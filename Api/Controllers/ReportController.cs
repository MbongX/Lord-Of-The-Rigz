using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Api.Dto.Report;
using Api.Services;
using static Api.Dto.Report.ReportDtos;

namespace Api.Controllers
{
  [ApiController]
  [Route("api/[controller]")]
  [Authorize(Roles = "Admin")]
  public class ReportController : ControllerBase
  {
    private readonly IReportService _reportService;

    public ReportController(IReportService reportService)
    {
      _reportService = reportService;
    }

    [HttpGet("sales")]
    public async Task<ActionResult<SalesReportDto>> GetSalesReport(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
      var report = await _reportService.GetSalesReportAsync(startDate, endDate);
      return Ok(report);
    }

    [HttpGet("revenue")]
    public async Task<ActionResult<RevenueReportDto>> GetRevenueReport(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate)
    {
      var report = await _reportService.GetRevenueReportAsync(startDate, endDate);
      return Ok(report);
    }

    [HttpGet("top-products")]
    public async Task<ActionResult<List<TopProductDto>>> GetTopProducts([FromQuery] int limit = 10)
    {
      var products = await _reportService.GetTopProductsAsync(limit);
      return Ok(products);
    }

    [HttpGet("top-customers")]
    public async Task<ActionResult<List<TopCustomerDto>>> GetTopCustomers([FromQuery] int limit = 10)
    {
      var customers = await _reportService.GetTopCustomersAsync(limit);
      return Ok(customers);
    }

    [HttpGet("order-status-summary")]
    public async Task<ActionResult<OrderStatusSummaryDto>> GetOrderStatusSummary()
    {
      var summary = await _reportService.GetOrderStatusSummaryAsync();
      return Ok(summary);
    }
  }
}
