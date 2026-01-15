namespace Api.Mappers
{
    using Api.Dto.ShoppingCarts.Items;
    using Api.Dto.ShoppingCarts.Items.Post;
    using Api.Dto.ShoppingCarts.Items.Put;
    using Api.Models;

    public static class ShoppingCartItemMappers
    {
        // Entity → DTO (Read)
        public static ShoppingCartItemDto ToDto(this ShoppingCartItems item)
        {
            return new ShoppingCartItemDto
            {
                ShoppingCartItemID = item.ShoppingCartItemID,
                ProductID = item.ProductID,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice
            };
        }

        // POST DTO → Entity
        public static ShoppingCartItems ToEntity(this AddCartItemDto dto, int cartId, decimal unitPrice)
        {
            return new ShoppingCartItems
            {
                ShoppingCartID = cartId,
                ProductID = dto.ProductID,
                Quantity = dto.Quantity,
                UnitPrice = unitPrice
            };
        }

        // PUT / PATCH
        public static void ApplyUpdate(this ShoppingCartItems item, UpdateCartItemDto dto)
        {
            item.Quantity = dto.Quantity;
            item.UpdatedDateTime = DateTime.UtcNow;
        }
    }
}