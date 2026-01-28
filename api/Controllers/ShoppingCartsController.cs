using api.Migrations;
using Api.Data;
using Api.Dto.ShoppingCarts;
using Api.Dto.ShoppingCarts.Items.Post;
using Api.Dto.ShoppingCarts.Items.Put;
using Api.Dto.ShoppingCarts.Put;
using Api.Mappers;
using Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace Api.Controllers
{
    [Route("api/shoppingcarts")]
    [ApiController]
    [Authorize]
    public class ShoppingCartsController : ControllerBase
    {
        private readonly ApplicationDBContext _context;

        public ShoppingCartsController(ApplicationDBContext context)
        {
            _context = context;
        }

        // =========================================================
        // GET CART BY WALLET (Primary Read Endpoint)
        // =========================================================
        [HttpGet("wallet/{walletId}")]
        public async Task<IActionResult> GetCartByWallet(int walletId)
        {
            var cart = await _context.ShoppingCarts
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.WalletAccountID == walletId);

            if (cart == null)
                return NotFound(new { message = "No active shopping cart found." });

            return Ok(cart.ToDto());
        }

        // =========================================================
        // ADD ITEM TO CART (Implicit Cart Creation)
        // =========================================================
        [HttpPost("wallet/{walletId}/items")]
        public async Task<IActionResult> AddItemToCart(
            int walletId,
            [FromBody] AddCartItemDto dto)
        {
            // Validate product
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.ProductID == dto.ProductID && p.IsActive);

            if (product == null)
                return NotFound(new { message = "Product not found or inactive." });

            if (dto.Quantity <= 0)
                return BadRequest(new { message = "Quantity must be greater than zero." });

            if (product.StockQuantity < dto.Quantity)
                return BadRequest(new { message = "Insufficient stock." });

            // Get or create cart
            var cart = await _context.ShoppingCarts
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.WalletAccountID == walletId);

            if (cart == null)
            {
                cart = new ShoppingCarts
                {
                    WalletAccountID = walletId,
                    CartStatus = "Active"
                };

                _context.ShoppingCarts.Add(cart);
                await _context.SaveChangesAsync();
            }

            // Check if item already exists
            var existingItem = cart.Items
                .FirstOrDefault(i => i.ProductID == dto.ProductID);

            if (existingItem != null)
            {
                existingItem.Quantity += dto.Quantity;
                existingItem.UpdatedDateTime = DateTime.UtcNow;
            }
            else
            {
                var newItem = dto.ToEntity(cart.ShoppingCartID, product.Price);
                cart.Items.Add(newItem);
            }

            cart.UpdatedDateTime = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(cart.ToDto());
        }


        // =========================================================
        // UPDATE ITEM QUANTITY
        // =========================================================
        [HttpPut("items/{itemId}")]
        public async Task<IActionResult> UpdateCartItem(
            int itemId,
            [FromBody] UpdateCartItemDto dto)
        {
            if (dto.Quantity <= 0)
                return BadRequest(new { message = "Quantity must be greater than zero." });

            var item = await _context.ShoppingCartItems
                .Include(i => i.ShoppingCarts)
                .FirstOrDefaultAsync(i => i.ShoppingCartItemID == itemId);

            if (item == null)
                return NotFound(new { message = "Cart item not found." });

            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.ProductID == item.ProductID);

            if (product.StockQuantity < dto.Quantity)
                return BadRequest(new { message = "Insufficient stock." });

            item.ApplyUpdate(dto);
            item.ShoppingCarts.UpdatedDateTime = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(item.ShoppingCarts.ToDto());
        }
        
        // =========================================================
        // UPDATE CART STATUS
        // =========================================================
        
        [HttpPut("wallet/{walletId}/status")]
        public async Task<IActionResult> UpdateCartStatus(
            int walletId,
            [FromBody] UpdateCartStatusDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.CartStatus))
                return BadRequest(new { message = "CartStatus is required." });

            var allowedStatuses = new[] 
            { 
                "Active", 
                "Locked", 
                "CheckedOut", 
                "Abandoned", 
                "Cancelled" 
            };

            if (!allowedStatuses.Contains(dto.CartStatus))
                return BadRequest(new { message = "Invalid cart status." });

            var cart = await _context.ShoppingCarts
                .FirstOrDefaultAsync(c => c.WalletAccountID == walletId);

            if (cart == null)
                return NotFound(new { message = "Cart not found." });

            cart.CartStatus = dto.CartStatus;
            cart.UpdatedDateTime = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(cart.ToDto());
        }


        // =========================================================
        // REMOVE ITEM FROM CART
        // =========================================================
        [HttpDelete("items/{itemId}")]
        public async Task<IActionResult> RemoveItemFromCart(int itemId)
        {
            var item = await _context.ShoppingCartItems
                .Include(i => i.ShoppingCarts)
                .FirstOrDefaultAsync(i => i.ShoppingCartItemID == itemId);

            if (item == null)
                return NotFound(new { message = "Cart item not found." });

            _context.ShoppingCartItems.Remove(item);
            item.ShoppingCarts.UpdatedDateTime = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(item.ShoppingCarts.ToDto());
        }

        // =========================================================
        // CLEAR CART (OPTIONAL BUT USEFUL)
        // =========================================================
        [HttpDelete("wallet/{walletId}")]
        public async Task<IActionResult> ClearCart(int walletId)
        {
            var cart = await _context.ShoppingCarts
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.WalletAccountID == walletId);

            if (cart == null)
                return NotFound(new { message = "Cart not found." });

            _context.ShoppingCartItems.RemoveRange(cart.Items);
            cart.UpdatedDateTime = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Cart cleared successfully." });
        }

    // =========================================================
    // CHECKOUT CART - COMPLETE IMPLEMENTATION
    // =========================================================
    [HttpPost("checkout")]
    [Authorize(Roles = "Admin, User")]
    public async Task<IActionResult> Checkout([FromBody] CheckoutRequestDto request)
    {
      using var transaction = await _context.Database.BeginTransactionAsync();
      try
      {
        // Get wallet
        var wallet = await _context.WalletAccounts
            .FirstOrDefaultAsync(w => w.WalletAccountID == request.WalletAccountID);

        if (wallet == null)
          return NotFound(new { message = "Wallet not found" });

        // Get active cart with items
        var cart = await _context.ShoppingCarts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(c => c.WalletAccountID == request.WalletAccountID && c.CartStatus == "Active");

        if (cart == null || !cart.Items.Any())
          return BadRequest(new { message = "Cart is empty" });

        // Calculate totals
        decimal subtotal = cart.Items.Sum(item => item.UnitPrice * item.Quantity);
        decimal deliveryFee = request.DeliveryOption == "PICKUP" ? 0 : (subtotal >= 5000 ? 250 : 75);
        decimal totalAmount = subtotal + deliveryFee;

        // Validate balance
        if (wallet.Balance < totalAmount)
          return BadRequest(new { message = "Insufficient wallet balance" });

        // Validate and deduct stock
        foreach (var item in cart.Items)
        {
          if (item.Product.StockQuantity < item.Quantity)
            return BadRequest(new { message = $"Insufficient stock for {item.Product.ProductName}" });

          item.Product.StockQuantity -= item.Quantity;
        }

        // Debit wallet
        wallet.Balance -= totalAmount;
        wallet.TotalSpent += totalAmount;
        wallet.LastUpdatedDateTime = DateTime.UtcNow;

        // Create wallet transaction
        var walletTransaction = new WalletTransactions
        {
          WalletAccountId = wallet.WalletAccountID,
          Amount = totalAmount,
          TransactionType = "DEBIT",
          TransactionDate = DateTime.UtcNow,
          Reference = $"Order Payment - {request.DeliveryOption}",
          BalanceAfter = wallet.Balance
        };
        _context.WalletTransactions.Add(walletTransaction);

        // Create order
        var order = new Orders
        {
          WalletAccountID = wallet.WalletAccountID,
          UserId = wallet.UserID,
          TotalAmount = totalAmount,
          CreatedDateTime = DateTime.UtcNow,
          PaymentMethod = "WALLET",
          Status = "PENDING"
        };
        _context.Orders.Add(order);
        await _context.SaveChangesAsync();

        // Create order items
        foreach (var cartItem in cart.Items)
        {
          var orderItem = new OrderItems
          {
            OrderID = order.OrderID,
            ProductID = cartItem.ProductID,
            Price = cartItem.UnitPrice,
            Quantity = cartItem.Quantity
          };
          _context.OrderItems.Add(orderItem);
        }

        // Mark cart as checked out
        cart.CartStatus = "CheckedOut";
        cart.UpdatedDateTime = DateTime.UtcNow;

        // Create new active cart
        var newCart = new ShoppingCarts
        {
          WalletAccountID = wallet.WalletAccountID,
          CartStatus = "Active",
          CreatedDateTime = DateTime.UtcNow,
          UpdatedDateTime = DateTime.UtcNow
        };
        _context.ShoppingCarts.Add(newCart);

        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return Ok(new
        {
          orderId = order.OrderID,
          message = "Checkout successful",
          totalAmount = totalAmount
        });
      }
      catch (Exception ex)
      {
        await transaction.RollbackAsync();
        return StatusCode(500, new { message = "Checkout failed", error = ex.Message });
      }
    }


  }
}
