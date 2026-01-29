namespace Api.Mappers
{
    using System.Linq;
    using Api.Dto.ShoppingCarts;
    using Api.Models;

    public static class ShoppingCartMappers
    {
        // Entity → DTO
        public static ShoppingCartDto ToDto(this ShoppingCarts cart)
        {
            return new ShoppingCartDto
            {
                ShoppingCartID = cart.ShoppingCartID,
                WalletAccountID = cart.WalletAccountID,
                CartStatus = cart.CartStatus,
                CreatedDateTime = cart.CreatedDateTime,
                Items = cart.Items.Select(i => i.ToDto()).ToList()
            };
        }
    }
}