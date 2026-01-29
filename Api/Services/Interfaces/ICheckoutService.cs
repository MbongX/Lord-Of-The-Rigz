namespace Api.Services.Interfaces
{
  public interface ICheckoutService
  {
    Task<int> CheckoutAsync(int walletAccountId);
  }

}
