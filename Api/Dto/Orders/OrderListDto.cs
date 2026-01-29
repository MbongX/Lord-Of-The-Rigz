namespace Api.Dto.Orders
{
  public class OrderListDto
  {
    public int OrderID { get; set; }
    public int WalletAccountID { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; }
    public int ItemCount { get; set; }
  }
}
