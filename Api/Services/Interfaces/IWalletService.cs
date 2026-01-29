using Api.Models;

namespace Api.Services.Interfaces
{
  public interface IWalletService
  {
    Task<WalletAccounts?> CreateWalletForUserAsync(int userId, string? description = null);
    Task<WalletAccounts?> GetWalletByUserIdAsync(int userId);
    Task<WalletAccounts?> GetWalletByIdAsync(int walletId);
    Task<WalletAccounts> TopUpAsync(int walletId, double amount);
  }
}
