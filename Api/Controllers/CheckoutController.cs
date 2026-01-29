using Api.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers
{
  [ApiController]
  [Route("api/checkout")]
  public class CheckoutController : ControllerBase
  {
    private readonly ICheckoutService _checkoutService;

    public CheckoutController(ICheckoutService checkoutService)
    {
      _checkoutService = checkoutService;
    }

    [HttpPost("{walletAccountId}")]
    public async Task<IActionResult> Checkout(int walletAccountId)
    {
      try
      {
        var orderId = await _checkoutService.CheckoutAsync(walletAccountId);
        return Ok(new { orderId });
      }
      catch (InvalidOperationException ex)
      {
        return BadRequest(ex.Message);
      }
    }
  }
}
