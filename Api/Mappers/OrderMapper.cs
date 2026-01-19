using Api.Dto.Orders;
using Api.Dto.OrderItemsDto;
using Api.Models;

namespace Api.Mappers
{
  public static class OrderMapper
  {
    // Map Order entity to OrderDetailsDto (with items)
    public static OrderDetailsDto ToDetailsDto(Order order)
    {
      return new OrderDetailsDto
      {
        OrderID = order.OrderID,
        WalletAccountID = order.WalletAccountID,
        TotalAmount = order.TotalAmount,
        Status = order.Status,
        CreatedDateTime = order.CreatedDateTime,
        Items = order.Items?.Select(OrderItemMapper.ToDto).ToList() ?? new()
      };
    }

    // Map Order entity to OrderListDto (without items, for listing)
    public static OrderListDto ToListDto(Order order)
    {
      return new OrderListDto
      {
        OrderID = order.OrderID,
        WalletAccountID = order.WalletAccountID,
        TotalAmount = order.TotalAmount,
        Status = order.Status,
        CreatedDateTime = order.CreatedDateTime,
        ItemCount = order.Items?.Count ?? 0
      };
    }

    // Map Order entity to CreateOrderResultDto (after creation)
    public static CreateOrderResultDto ToCreateResultDto(Order order)
    {
      return new CreateOrderResultDto
      {
        OrderID = order.OrderID,
        TotalAmount = order.TotalAmount,
        Status = order.Status,
        CreatedDateTime = order.CreatedDateTime
      };
    }
  }
}
