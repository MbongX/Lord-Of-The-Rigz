namespace Api.Services.Interfaces
{
  using Api.Models;

  public interface ICheckoutService
  {
    /// <summary>
    /// Processes checkout with delivery options
    /// </summary>
    Task<int> CheckoutAsync(int walletAccountId, string deliveryOption = "Pick-up");

    /// <summary>
    /// Gets or creates an active shopping cart for a wallet account
    /// </summary>
    Task<ShoppingCart> GetOrCreateActiveCartAsync(int walletAccountId);
  }
}
