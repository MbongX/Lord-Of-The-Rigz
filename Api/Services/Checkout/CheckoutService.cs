using Api.Data;
using Api.Models;
using Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

public class CheckoutService : ICheckoutService
{
  private readonly ApplicationDBContext _context;

  public CheckoutService(ApplicationDBContext context)
  {
    _context = context;
  }

  /// <summary>
  /// Existing CheckoutAsync - ENHANCED with delivery options and auto cart creation
  /// </summary>
  public async Task<int> CheckoutAsync(int walletAccountId, string deliveryOption = "Pick-up")
  {
    using var transaction = await _context.Database.BeginTransactionAsync();

    try
    {
      //Load ACTIVE cart items
      var cart = await _context.ShoppingCarts
          .Include(c => c.Items)
          .ThenInclude(item => item.Product)
          .FirstOrDefaultAsync(c =>
              c.WalletAccountID == walletAccountId &&
              c.CartStatus == "ACTIVE");

      if (cart == null || !cart.Items.Any())
        throw new InvalidOperationException("Cart is empty");

      //Recalculate total (authoritative)
      decimal cartTotal = 0;
      foreach (var item in cart.Items)
      {
        if (item.Product == null)
          throw new InvalidOperationException("Invalid product in cart");

        // Validate stock
        if (item.Product.StockQuantity < item.Quantity)
          throw new InvalidOperationException($"Insufficient stock for {item.Product.ProductName}");

        cartTotal += item.Product.Price * item.Quantity;
      }

      // Calculate delivery cost
      decimal deliveryCost = deliveryOption == "Delivery"
          ? (cartTotal > 5000 ? 250 : 75)
          : 0;

      decimal totalAmount = cartTotal + deliveryCost;

      //Load wallet
      var wallet = await _context.WalletAccounts
          .FirstOrDefaultAsync(w => w.WalletAccountID == walletAccountId);

      if (wallet == null)
        throw new InvalidOperationException("Wallet not found");

      if (wallet.Balance < totalAmount)
        throw new InvalidOperationException($"Insufficient balance. Required: R{totalAmount:F2}, Available: R{wallet.Balance:F2}");

      //Create Order
      var order = new Order
      {
        WalletAccountID = walletAccountId,
        TotalAmount = totalAmount,
        PaymentMethod = "Wallet",
        Status = deliveryOption == "Delivery" ? "Pending Delivery" : "Ready for Pickup",
        CreatedDateTime = DateTime.UtcNow
      };

      foreach (var item in cart.Items)
      {
        order.Items.Add(new OrderItem
        {
          ProductID = item.ProductID,
          Price = item.Product.Price,
          Quantity = item.Quantity
        });

        // Deduct stock quantities
        item.Product.StockQuantity -= item.Quantity;
      }

      _context.Orders.Add(order);

      //Deduct wallet balance
      wallet.Balance -= totalAmount;
      wallet.TotalSpent += totalAmount;
      wallet.LastUpdatedDateTime = DateTime.UtcNow;

      // Add wallet transaction record
      var transaction_record = new WalletTransaction
      {
        WalletAccountId = walletAccountId,
        Amount = -totalAmount,
        TransactionType = "Purchase",
        TransactionDate = DateTime.UtcNow,
        Reference = $"Order {order.OrderID} - {deliveryOption}",
        BalanceAfter = wallet.Balance
      };
      _context.WalletTransactions.Add(transaction_record);

      //Mark cart as CHECKED_OUT
      cart.CartStatus = "CHECKED_OUT";
      cart.UpdatedDateTime = DateTime.UtcNow;

      // Create NEW ACTIVE cart for user
      var newCart = new Models.ShoppingCart
      {
        WalletAccountID = walletAccountId,
        CartStatus = "ACTIVE",
        CreatedDateTime = DateTime.UtcNow,
        UpdatedDateTime = DateTime.UtcNow
      };
      _context.ShoppingCarts.Add(newCart);

      await _context.SaveChangesAsync();
      await transaction.CommitAsync();

      return order.OrderID;
    }
    catch
    {
      await transaction.RollbackAsync();
      throw;
    }
  }

  /// <summary>
  ///  Get or create active cart (for login)
  /// </summary>
  public async Task<Models.ShoppingCart> GetOrCreateActiveCartAsync(int walletAccountId)
  {
    var activeCart = await _context.ShoppingCarts
        .FirstOrDefaultAsync(sc => sc.WalletAccountID == walletAccountId && sc.CartStatus == "ACTIVE");

    if (activeCart != null)
      return activeCart;

    // Create new active cart
    var newCart = new Models.ShoppingCart
    {
      WalletAccountID = walletAccountId,
      CartStatus = "ACTIVE",
      CreatedDateTime = DateTime.UtcNow,
      UpdatedDateTime = DateTime.UtcNow
    };

    _context.ShoppingCarts.Add(newCart);
    await _context.SaveChangesAsync();

    return newCart;
  }
}
