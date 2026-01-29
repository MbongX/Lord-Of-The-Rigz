using Api.Data;
using Api.Dto.ShoppingCarts;
using Microsoft.EntityFrameworkCore;

namespace Api.Services.ShoppingCart
{
  using Api.Services.Interfaces;
  using Api.Models;
  
  public class ShoppingCartService : IShoppingCartService
  {
    private readonly ApplicationDBContext _context;
    public ShoppingCartService(ApplicationDBContext context)
    {
      _context = context;
    }
    public async Task<CheckoutResponseDto> CheckoutAsync(int walletAccountId)
    {
      // Begin Transaction
       
      using var transaction = await _context.Database.BeginTransactionAsync();
      
      try
      {
        var cartItems = await _context.ShoppingCarts
          .Include(s => s.WalletAccount)
          .Include(w => w.Items)
          .ThenInclude(p => p.Product)
          .Where(s => s.WalletAccountID == walletAccountId && s.CartStatus == "OPEN")
          .ToListAsync();

        if (!cartItems.Any())
        {
          throw new InvalidOperationException("There are no shopping cart items, within cart");
        }
        
        decimal total = 0;

        foreach (var item in cartItems)
        {
          //iterate through and validate if stock Quant <item quant
          //if(item.Items)
          //else
          // Perform calcs -> total
        }

        var wallet = await _context.WalletAccounts
          .FirstAsync(w => w.WalletAccountID == walletAccountId);
       
        if(wallet.Balance < total)
          throw new InvalidOperationException("You do not have enough money");
        
        // Else deduct money from acc
        wallet.Balance -= total;
        
        // Deduct stock + clase cart items
        /*
        foreach (item in cartItems)
        {
          item.Product.StockQuantity -= item.Quantity.value;
          item.CartStatus = "CHECKED_OUT";
          item..UpdatedDateTime = DateTime.UtcNow;
        }
*/
        await _context.SaveChangesAsync();
        await transaction.CommitAsync();

        return new CheckoutResponseDto
        {
          CartId = cartItems.First().ShoppingCartID,
          TotalAmount = total,
          CheckoutDate = DateTime.UtcNow
        };
      }
      catch (Exception e)
      {
        Console.WriteLine(e);
        await transaction.RollbackAsync();
        throw;
      }
    }
  }
}