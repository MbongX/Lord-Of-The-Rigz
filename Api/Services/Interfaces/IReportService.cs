
using Api.Dto;
using static Api.Dto.Report.ReportDtos;

namespace Api.Services
{
  public interface IReportService
  {
    Task<SalesReportDto> GetSalesReportAsync(DateTime? startDate, DateTime? endDate);
    Task<RevenueReportDto> GetRevenueReportAsync(DateTime? startDate, DateTime? endDate);
    Task<List<TopProductDto>> GetTopProductsAsync(int limit);
    Task<List<TopCustomerDto>> GetTopCustomersAsync(int limit);
    Task<OrderStatusSummaryDto> GetOrderStatusSummaryAsync();
  }
}
