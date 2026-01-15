namespace Api.Dto.ShoppingCarts.Items
{
    using System;

    public class ShoppingCartItemDto
    {
        public int ShoppingCartItemID { get; set; }
        public int ProductID { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
    }
}