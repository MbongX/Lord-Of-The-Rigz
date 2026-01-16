namespace Api.Dto.ShoppingCarts
{
  public class CheckoutResponseDto
  {
    public int CartId { get; set; }
    public decimal TotalAmount { get; set; }
    public DateTime CheckoutDate { get; set; }
  }
}