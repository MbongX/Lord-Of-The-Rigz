namespace Api.Dto.ShoppingCarts.Items
{
    using System;

  public class ShoppingCartItemDto
  {
    public int ShoppingCartItemID { get; set; }
    public int ProductID { get; set; }
    public string ProductName { get; set; }
    public string ProductImage { get; set; }
    public string CategoryName { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal Subtotal { get; set; }
    public int AvailableStock { get; set; }
  }
}