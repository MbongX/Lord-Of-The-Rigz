

namespace Api.Services.Interfaces
{
  using Api.Models;
  public interface IOrderService
  {
    Task<Models.Order> CheckoutAsync(int walletAccountId);
    Task<List<Models.Order>> GetOrdersAsync();
    Task<Models.Order?> GetOrderByIdAsync(int orderId);
    Task<List<Models.Order>> GetOrdersByWalletIdAsync(int walletAccountId); // NEW
    Task CancelOrderAsync(int orderId);
    Task UpdateOrderStatusAsync(int orderId, string status); // NEW
  }
}
