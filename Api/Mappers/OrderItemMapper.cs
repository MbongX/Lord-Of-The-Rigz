using Api.Dto.OrderItemsDto;
using Api.Models;

namespace Api.Mappers
{
  public static class OrderItemMapper
  {
    public static OrderItemDto ToDto(OrderItem item)
    {
      return new OrderItemDto
      {
        OrderItemID = item.OrderItemID,
        ProductID = item.ProductID,
        ProductName = item.Product?.ProductName ?? "Unknown Product",
        UnitPrice = item.UnitPrice,
        Quantity = item.Quantity
      };
    }
  }
}
