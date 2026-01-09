namespace Api.Services.Interfaces
{
  public interface IWalletService
  {
    Task<Wallet> CreateWalletForUserAsync(int userId, string? description = null);
    Task<Wallet?> GetWalletByUserIdAsync(int userId);
    Task<Wallet?> GetWalletByIdAsync(int walletId);
    Task<Wallet> TopUpAsync(int walletId, double amount);
  }
}
