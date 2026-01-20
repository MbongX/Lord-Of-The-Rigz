namespace Api.Dto.Report
{
  public class ReportDtos
  {
    public class SalesReportDto
    {
      public decimal TotalSales { get; set; }
      public int TotalOrders { get; set; }
      public decimal AverageOrderValue { get; set; }
      public DateTime StartDate { get; set; }
      public DateTime EndDate { get; set; }
      public List<DailySalesDto> DailySales { get; set; }
    }

    public class DailySalesDto
    {
      public DateTime Date { get; set; }
      public decimal TotalSales { get; set; }
      public int OrderCount { get; set; }
    }

    public class RevenueReportDto
    {
      public decimal TotalRevenue { get; set; }
      public decimal WalletRevenue { get; set; }
      public decimal CardRevenue { get; set; }
      public List<MonthlyRevenueDto> MonthlyRevenue { get; set; }
    }

    public class MonthlyRevenueDto
    {
      public int Year { get; set; }
      public int Month { get; set; }
      public decimal Revenue { get; set; }
    }

    public class TopProductDto
    {
      public int ProductId { get; set; }
      public string ProductName { get; set; }
      public int QuantitySold { get; set; }
      public decimal TotalRevenue { get; set; }
    }

    public class TopCustomerDto
    {
      public int UserId { get; set; }
      public string CustomerName { get; set; }
      public string Email { get; set; }
      public int TotalOrders { get; set; }
      public decimal TotalSpent { get; set; }
    }

    public class OrderStatusSummaryDto
    {
      public int PendingOrders { get; set; }
      public int ProcessingOrders { get; set; }
      public int CompletedOrders { get; set; }
      public int CancelledOrders { get; set; }
      public int TotalOrders { get; set; }
    }
  }
}
