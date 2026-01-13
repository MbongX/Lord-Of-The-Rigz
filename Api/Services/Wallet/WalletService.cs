using Api.Data;
git status
  using Api.Models;
using Api.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Api.Services.WHub; // adjust namespace if your hub is elsewhere

namespace Api.Services.Wallet
{
  public class WalletService : IWalletService
  {
    private readonly ApplicationDBContext _context;
    private readonly IHubContext<WalletHub> _hub;

    public WalletService(ApplicationDBContext context, IHubContext<WalletHub> hub)
    {
      _context = context;
      _hub = hub;
    }

    public async Task<WalletAccounts?> CreateWalletForUserAsync(int userId, string? description = null)
    {
      // Return existing wallet if present
      var existing = await _context.WalletAccounts.FirstOrDefaultAsync(w => w.UserID == userId);
      if (existing != null) return existing;

      var wallet = new WalletAccounts
      {
        UserID = userId,
        Balance = 0m,
        TotalDeposits = 0m,
        TotalSpent = 0m,
        Description = string.IsNullOrWhiteSpace(description) ? "Default wallet" : description,
        CreatedDateTime = DateTime.UtcNow,
        LastUpdatedDateTime = DateTime.UtcNow
      };

      _context.WalletAccounts.Add(wallet);
      await _context.SaveChangesAsync();
      return wallet;
    }

    public Task<WalletAccounts?> GetWalletByUserIdAsync(int userId)
    {
      return _context.WalletAccounts.FirstOrDefaultAsync(w => w.UserID == userId);
    }

    public Task<WalletAccounts?> GetWalletByIdAsync(int walletId)
    {
      return _context.WalletAccounts.FirstOrDefaultAsync(w => w.WalletAccountID == walletId);
    }

    public async Task<WalletAccounts> TopUpAsync(int walletId, double amount)
    {
      if (amount <= 0) throw new ArgumentException("Top-up amount must be positive", nameof(amount));

      var wallet = await _context.WalletAccounts.FirstOrDefaultAsync(w => w.WalletAccountID == walletId);
      if (wallet == null) throw new InvalidOperationException("Wallet not found");

      // Use decimal arithmetic consistent with model
      var deposit = Convert.ToDecimal(amount);
      wallet.Balance += deposit;
      wallet.TotalDeposits += deposit;
      wallet.LastUpdatedDateTime = DateTime.UtcNow;

      _context.WalletAccounts.Update(wallet);
      await _context.SaveChangesAsync();

      // Notify connected clients in the user's group
      await _hub.Clients.Group($"user-{wallet.UserID}").SendAsync("WalletBalanceUpdated", new
      {
        walletId = wallet.WalletAccountID,
        balance = wallet.Balance
      });

      return wallet;
    }
  }
}
