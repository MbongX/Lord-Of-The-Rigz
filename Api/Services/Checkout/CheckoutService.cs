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

  public async Task<int> CheckoutAsync(int walletAccountId)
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
      decimal total = 0;

      foreach (var item in cart.Items)
      {
        if (item.Product == null)
          throw new InvalidOperationException("Invalid product in cart");

        total += item.Product.Price * item.Quantity;
      }

      //Load wallet
      var wallet = await _context.WalletAccounts
          .FirstOrDefaultAsync(w => w.WalletAccountID == walletAccountId);

      if (wallet == null)
        throw new InvalidOperationException("Wallet not found");

      if (wallet.Balance < total)
        throw new InvalidOperationException("Insufficient balance");

      //Create Order
      var order = new Order
      {
        WalletAccountID = walletAccountId,
        TotalAmount = total,
        CreatedDateTime = DateTime.UtcNow
      };

      foreach (var item in cart.Items)
      {
        order.Items.Add(new OrderItem
        {
          ProductID = item.ProductID,
          UnitPrice = item.Product.Price,
          Quantity = item.Quantity
        });
      }

      _context.Orders.Add(order);

      //Deduct wallet balance
      wallet.Balance -= total;

      //Mark cart items as CHECKED_OUT
      cart.CartStatus = "CHECKED_OUT";
      cart.UpdatedDateTime = DateTime.UtcNow;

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
}
