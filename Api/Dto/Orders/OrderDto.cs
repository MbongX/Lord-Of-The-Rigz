using Api.Dto.OrderItems;

namespace Api.Dto.Orders
{
  public class OrderDto
  {
    public int OrderID { get; set; }
    public decimal TotalAmount { get; set; }
    public DateTime CreatedDateTime { get; set; }
    public List<OrderItemDto> Items { get; set; }
  }

}
