namespace Api.Dto.OrderItemsDto
{
  public class OrderItemDto
  {
    public int OrderItemID { get; set; }
    public int ProductID { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }
    public decimal LineTotal => UnitPrice * Quantity;
  }
}
