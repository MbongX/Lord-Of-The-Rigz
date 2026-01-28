using Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Api.Controllers
{
  [ApiController]
  [Route("api/[controller]")]
  [Authorize]
  public class CheckoutController : ControllerBase
  {
    private readonly ICheckoutService _checkoutService;
    private readonly ILogger<CheckoutController> _logger;

    public CheckoutController(ICheckoutService checkoutService, ILogger<CheckoutController> logger)
    {
      _checkoutService = checkoutService;
      _logger = logger;
    }

    /// <summary>
    /// Process checkout with delivery options
    /// </summary>
    [HttpPost("process")]
    public async Task<IActionResult> ProcessCheckout([FromBody] CheckoutRequestDto request)
    {
      try
      {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(userIdClaim, out int userId))
          return Unauthorized(new { message = "Invalid user token" });

        // Get wallet account for user
        var walletAccount = await _context.WalletAccounts
            .FirstOrDefaultAsync(w => w.UserID == userId);

        if (walletAccount == null)
          return BadRequest(new { message = "Wallet account not found" });

        // Process checkout
        var orderId = await _checkoutService.CheckoutAsync(
            walletAccount.WalletAccountID,
            request.DeliveryOption);

        return Ok(new
        {
          success = true,
          message = "Checkout successful",
          orderId = orderId,
          deliveryOption = request.DeliveryOption
        });
      }
      catch (InvalidOperationException ex)
      {
        _logger.LogWarning(ex, "Checkout validation failed");
        return BadRequest(new { message = ex.Message });
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, "Checkout failed");
        return StatusCode(500, new { message = "Checkout failed. Please try again." });
      }
    }

    /// <summary>
    /// Calculate delivery cost
    /// </summary>
    [HttpGet("delivery-cost")]
    public IActionResult CalculateDeliveryCost([FromQuery] decimal cartTotal)
    {
      decimal deliveryCost = cartTotal > 5000 ? 250 : 75;

      return Ok(new
      {
        pickupCost = 0,
        deliveryCost = deliveryCost,
        insuranceIncluded = cartTotal > 5000
      });
    }
  }

  public class CheckoutRequestDto
  {
    public string DeliveryOption { get; set; } // "Pick-up" or "Delivery"
  }
}
