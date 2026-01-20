using Api.Data;
using Api.Dto;
using Microsoft.EntityFrameworkCore;
using static Api.Dto.Report.ReportDtos;

namespace Api.Services
{
  public class ReportService : IReportService
  {
    private readonly ApplicationDBContext _context;

    public ReportService(ApplicationDBContext context)
    {
      _context = context;
    }

    public async Task<SalesReportDto> GetSalesReportAsync(DateTime? startDate, DateTime? endDate)
    {
      var start = startDate ?? DateTime.Now.AddMonths(-1);
      var end = endDate ?? DateTime.Now;

      var orders = await _context.Orders
          .Where(o => o.OrderDate >= start && o.OrderDate <= end && o.OrderStatus == "Completed")
          .ToListAsync();

      var dailySales = orders
          .GroupBy(o => o.OrderDate.Date)
          .Select(g => new DailySalesDto
          {
            Date = g.Key,
            TotalSales = g.Sum(o => o.TotalAmount),
            OrderCount = g.Count()
          })
          .OrderBy(d => d.Date)
          .ToList();

      return new SalesReportDto
      {
        TotalSales = orders.Sum(o => o.TotalAmount),
        TotalOrders = orders.Count,
        AverageOrderValue = orders.Any() ? orders.Average(o => o.TotalAmount) : 0,
        StartDate = start,
        EndDate = end,
        DailySales = dailySales
      };
    }

    public async Task<RevenueReportDto> GetRevenueReportAsync(DateTime? startDate, DateTime? endDate)
    {
      var start = startDate ?? DateTime.Now.AddMonths(-12);
      var end = endDate ?? DateTime.Now;

      var orders = await _context.Orders
          .Where(o => o.OrderDate >= start && o.OrderDate <= end && o.OrderStatus == "Completed")
          .ToListAsync();

      var monthlyRevenue = orders
          .GroupBy(o => new { o.OrderDate.Year, o.OrderDate.Month })
          .Select(g => new MonthlyRevenueDto
          {
            Year = g.Key.Year,
            Month = g.Key.Month,
            Revenue = g.Sum(o => o.TotalAmount)
          })
          .OrderBy(m => m.Year)
          .ThenBy(m => m.Month)
          .ToList();

      return new RevenueReportDto
      {
        TotalRevenue = orders.Sum(o => o.TotalAmount),
        WalletRevenue = orders.Where(o => o.PaymentMethod == "Wallet").Sum(o => o.TotalAmount),
        CardRevenue = orders.Where(o => o.PaymentMethod == "Card").Sum(o => o.TotalAmount),
        MonthlyRevenue = monthlyRevenue
      };
    }

    public async Task<List<TopProductDto>> GetTopProductsAsync(int limit)
    {
      var topProducts = await _context.OrderItems
          .Include(oi => oi.Product)
          .GroupBy(oi => new { oi.ProductID, oi.Product.Name })
          .Select(g => new TopProductDto
          {
            ProductId = g.Key.ProductID,
            ProductName = g.Key.Name,
            QuantitySold = g.Sum(oi => oi.Quantity),
            TotalRevenue = g.Sum(oi => oi.Price * oi.Quantity)
          })
          .OrderByDescending(p => p.TotalRevenue)
          .Take(limit)
          .ToListAsync();

      return topProducts;
    }

    public async Task<List<TopCustomerDto>> GetTopCustomersAsync(int limit)
    {
      var topCustomers = await _context.Orders
          .Include(o => o.User)
          .Where(o => o.OrderStatus == "Completed" && o.UserId != null)  // Filter out nulls
          .GroupBy(o => new { o.UserId, o.User!.Firstname, o.User.Lastname, o.User.EmailAddress })
          .Select(g => new TopCustomerDto
          {
            UserId = g.Key.UserId ?? 0,  
            CustomerName = $"{g.Key.Firstname} {g.Key.Lastname}",
            Email = g.Key.EmailAddress,
            TotalOrders = g.Count(),
            TotalSpent = g.Sum(o => o.TotalAmount)
          })
          .OrderByDescending(c => c.TotalSpent)
          .Take(limit)
          .ToListAsync();

      return topCustomers;
    }


    public async Task<OrderStatusSummaryDto> GetOrderStatusSummaryAsync()
    {
      var orders = await _context.Orders.ToListAsync();

      return new OrderStatusSummaryDto
      {
        PendingOrders = orders.Count(o => o.OrderStatus == "Pending"),
        ProcessingOrders = orders.Count(o => o.OrderStatus == "Processing"),
        CompletedOrders = orders.Count(o => o.OrderStatus == "Completed"),
        CancelledOrders = orders.Count(o => o.OrderStatus == "Cancelled"),
        TotalOrders = orders.Count
      };
    }
  }
}
