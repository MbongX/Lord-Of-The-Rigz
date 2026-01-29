using Api.Dto.ShoppingCarts;

namespace Api.Services.Interfaces;

public interface IShoppingCartService
{
    public Task<CheckoutResponseDto> CheckoutAsync(int walletAccountId);
}