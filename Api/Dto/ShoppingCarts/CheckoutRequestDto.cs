namespace Api.Dto.ShoppingCarts
{
  /// <summary>
  /// DTO for checkout request containing delivery options and payment details
  /// </summary>
  public class CheckoutRequestDto
  {
    /// <summary>
    /// Shopping cart ID to checkout
    /// </summary>
    public int ShoppingCartId { get; set; }

    /// <summary>
    /// Delivery option: "Pick-up" or "Delivery"
    /// </summary>
    public string DeliveryOption { get; set; }

    /// <summary>
    /// Calculated delivery cost
    /// </summary>
    public decimal DeliveryCost { get; set; }
  }
}
