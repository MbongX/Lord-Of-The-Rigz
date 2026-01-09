using Api.Data;
using Api.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;
using Api.Services.Hub

namespace Api.Services.Wallet
{
  public class WalletService
  {
    /// <summary>
    /// Manages wallet lifecycle: creation, lookup, top-ups.
    /// Notifies clients via SignalR on balance changes.
    /// </summary>
    public class WalletService : IWalletService
    {
      private readonly ApplicationDBContext _context;
      private readonly IHubContext<WalletHub> _hub;

      public WalletService(ApplicationDBContext context, IHubContext<WalletHub> hub)
      {
        _context = context;
        _hub = hub;
      }

      public async Task<Wallet> CreateWalletForUserAsync(int userId, string? description = null)
      {
        var existing = await _context.Wallets.FirstOrDefaultAsync(w => w.UserID == userId);
        if (existing != null) return existing;

        var wallet = new Wallet
        {
          UserID = userId,
          Balance = 0.0,
          TotalDeposits = 0.0,
          TotalSpent = 0.0,
          Description = description,
          CreatedDateTime = DateTime.UtcNow,
          LastUpdatedDateTime = DateTime.UtcNow
        };

        _context.Wallets.Add(wallet);
        await _context.SaveChangesAsync();

        return wallet;
      }

      public async Task<Wallet?> GetWalletByUserIdAsync(int userId)
      {
        return await _context.Wallets.FirstOrDefaultAsync(w => w.UserID == userId);
      }

      public async Task<Wallet?> GetWalletByIdAsync(int walletId)
      {
        return await _context.Wallets.FirstOrDefaultAsync(w => w.WalletAccountID == walletId);
      }

      /// <summary>
      /// Top up wallet and broadcast the new balance to the user's connected clients via SignalR
      /// </summary>
      public async Task<Wallet> TopUpAsync(int walletId, double amount)
      {
        if (amount <= 0) throw new ArgumentException("Top-up amount must be positive", nameof(amount));

        var wallet = await _context.Wallets.FirstOrDefaultAsync(w => w.WalletAccountID == walletId);
        if (wallet == null) throw new InvalidOperationException("Wallet not found");

        wallet.Balance += amount;
        wallet.TotalDeposits += amount;
        wallet.LastUpdatedDateTime = DateTime.UtcNow;

        _context.Wallets.Update(wallet);
        await _context.SaveChangesAsync();

        // Broadcast balance update to the user via SignalR; group by user ID (e.g. "user-{userId}")
        await _hub.Clients.Group($"user-{wallet.UserID}").SendAsync("WalletBalanceUpdated", new
        {
          walletId = wallet.WalletAccountID,
          balance = wallet.Balance
        });

        return wallet;
      }
    }
  }
}
