using Api.Dto.OrderItems;
using OrderItemDto = Api.Dto.OrderItemsDto.OrderItemDto;

namespace Api.Dto.Orders
{
  public class OrderDetailsDto
  {
    public int OrderID { get; set; }
    public int WalletAccountID { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; }
    public List<OrderItemDto> Items { get; set; } = new();
  }
}
