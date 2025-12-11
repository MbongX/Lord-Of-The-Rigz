namespace Api.Dto.ShoppingCarts.Post
{
  public class AssignShoppingCartDto
  {
    //public int ShoppingCartID { get; set; }
    public int? WalletAccountID { get; set; }
    public int? ProductID { get; set; }
    public int? Quantity { get; set; }
    public decimal? UnitPrice { get; set; }
    public string? CartStatus { get; set; }
    public DateTime? CreatedDateTime { get; set; }
    public DateTime? AddedDateTime { get; set; }
    //public DateTime? UpdatedDateTime { get; set; }

  }
}
