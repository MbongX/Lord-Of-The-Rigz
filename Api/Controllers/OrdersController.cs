using Api.Mappers;
using Api.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers
{
  [ApiController]
  [Route("api/orders")]
  public class OrdersController : ControllerBase
  {
    private readonly IOrderService _orderService;

    public OrdersController(IOrderService orderService)
    {
      _orderService = orderService;
    }

    // POST: api/orders/checkout/{walletAccountId}
    // Create order from cart and process checkout
    [HttpPost("checkout/{walletAccountId}")]
    public async Task<IActionResult> Checkout(int walletAccountId)
    {
      try
      {
        var order = await _orderService.CheckoutAsync(walletAccountId);
        return Ok(OrderMapper.ToCreateResultDto(order));
      }
      catch (Exception ex)
      {
        return BadRequest(new { message = ex.Message });
      }
    }

    // GET: api/orders
    // Get all orders (for admin)
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
      var orders = await _orderService.GetOrdersAsync();
      return Ok(orders.Select(OrderMapper.ToListDto));
    }

    // GET: api/orders/{orderId}
    // Get order by ID with full details
    [HttpGet("{orderId}")]
    public async Task<IActionResult> GetById(int orderId)
    {
      var order = await _orderService.GetOrderByIdAsync(orderId);

      if (order == null)
        return NotFound(new { message = "Order not found" });

      return Ok(OrderMapper.ToDetailsDto(order));
    }

    // GET: api/orders/wallet/{walletAccountId}
    // Get orders by wallet account ID (for user order history)
    [HttpGet("wallet/{walletAccountId}")]
    public async Task<IActionResult> GetByWalletId(int walletAccountId)
    {
      var orders = await _orderService.GetOrdersByWalletIdAsync(walletAccountId);
      return Ok(orders.Select(OrderMapper.ToListDto));
    }

    // PUT: api/orders/{orderId}/cancel
    // Cancel an order
    [HttpPut("{orderId}/cancel")]
    public async Task<IActionResult> Cancel(int orderId)
    {
      try
      {
        await _orderService.CancelOrderAsync(orderId);
        return NoContent();
      }
      catch (Exception ex)
      {
        return BadRequest(new { message = ex.Message });
      }
    }

    // PUT: api/orders/{orderId}/status
    // Update order status (for admin)
    [HttpPut("{orderId}/status")]
    public async Task<IActionResult> UpdateStatus(int orderId, [FromBody] string status)
    {
      try
      {
        await _orderService.UpdateOrderStatusAsync(orderId, status);
        return NoContent();
      }
      catch (Exception ex)
      {
        return BadRequest(new { message = ex.Message });
      }
    }
  }
}
