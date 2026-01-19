namespace Api.Dto.Orders
{
  public class CreateOrderResultDto
  {
    public int OrderID { get; set; }
    public decimal TotalAmount { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; }
  }
}
