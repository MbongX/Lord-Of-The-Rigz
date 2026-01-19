using Api.Data;
using Api.Models;
using Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Api.Services.Order
{
    public class OrderService : IOrderService
    {
        private readonly ApplicationDBContext _context;

        public OrderService(ApplicationDBContext context)
        {
            _context = context;
        }

        // Create order from shopping cart and process checkout
        public async Task<Models.Order> CheckoutAsync(int walletAccountId)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // Get wallet with cart and cart items
                var wallet = await _context.WalletAccounts
                    .Include(w => w.ShoppingCart)
                        .ThenInclude(c => c.Items)
                            .ThenInclude(i => i.Product)
                    .FirstOrDefaultAsync(w => w.WalletAccountID == walletAccountId);

                if (wallet == null)
                    throw new Exception("Wallet not found");

                var cart = wallet.ShoppingCart;
                if (cart == null || !cart.Items.Any())
                    throw new Exception("Cart is empty");

                // Calculate total
                var total = cart.Items.Sum(i => i.Quantity * i.UnitPrice);

                // Check wallet balance
                if (wallet.Balance < total)
                    throw new Exception("Insufficient wallet balance");

                // Deduct from wallet
                wallet.Balance -= total;

                // Create order
                var order = new Models.Order
                {
                    WalletAccountID = walletAccountId,
                    TotalAmount = total,
                    Status = "Paid",
                    CreatedDateTime = DateTime.UtcNow,
                    Items = cart.Items.Select(ci => new OrderItem
                    {
                        ProductID = ci.ProductID,
                        Quantity = ci.Quantity,
                        UnitPrice = ci.UnitPrice
                    }).ToList()
                };

                _context.Orders.Add(order);

                // Clear cart items after successful order
                _context.ShoppingCartItems.RemoveRange(cart.Items);

                // Update cart status to converted
                cart.CartStatus = "Converted";

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                // Reload order with product details for response
                return await _context.Orders
                    .Include(o => o.Items)
                        .ThenInclude(i => i.Product)
                    .FirstAsync(o => o.OrderID == order.OrderID);
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        // Get all orders (for admin)
        public async Task<List<Models.Order>> GetOrdersAsync()
        {
            return await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(i => i.Product)
                .Include(o => o.WalletAccount)
                .OrderByDescending(o => o.CreatedDateTime)
                .ToListAsync();
        }

        // Get order by ID
        public async Task<Models.Order?> GetOrderByIdAsync(int orderId)
        {
            return await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(i => i.Product)
                .Include(o => o.WalletAccount)
                .FirstOrDefaultAsync(o => o.OrderID == orderId);
        }

        // Get orders by wallet ID (for user order history)
        public async Task<List<Models.Order>> GetOrdersByWalletIdAsync(int walletAccountId)
        {
            return await _context.Orders
                .Include(o => o.Items)
                    .ThenInclude(i => i.Product)
                .Where(o => o.WalletAccountID == walletAccountId)
                .OrderByDescending(o => o.CreatedDateTime)
                .ToListAsync();
        }

        // Cancel an order
        public async Task CancelOrderAsync(int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.WalletAccount)
                .FirstOrDefaultAsync(o => o.OrderID == orderId);

            if (order == null)
                throw new Exception("Order not found");

            if (order.Status == "Cancelled")
                throw new Exception("Order is already cancelled");

            // Update order status
            order.Status = "Cancelled";

            // Optional: Refund to wallet
            if (order.WalletAccount != null)
            {
                order.WalletAccount.Balance += order.TotalAmount;
            }

            await _context.SaveChangesAsync();
        }

        // Update order status (for admin)
        public async Task UpdateOrderStatusAsync(int orderId, string status)
        {
            var order = await _context.Orders.FindAsync(orderId);

            if (order == null)
                throw new Exception("Order not found");

            // Validate status
            var validStatuses = new[] { "Paid", "Processing", "Shipped", "Delivered", "Cancelled" };
            if (!validStatuses.Contains(status))
                throw new Exception($"Invalid status. Valid statuses: {string.Join(", ", validStatuses)}");

            order.Status = status;
            await _context.SaveChangesAsync();
        }
    }
}
