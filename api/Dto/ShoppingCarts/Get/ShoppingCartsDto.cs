using Api.Dto.ShoppingCarts.Items;

namespace Api.Dto.ShoppingCarts
{
  using System;
  using System.Collections.Generic;

  public class ShoppingCartDto
  {
    public int ShoppingCartID { get; set; }
    public int WalletAccountID { get; set; }
    public string CartStatus { get; set; }
    public DateTime CreatedDateTime { get; set; }
    public DateTime UpdatedDateTime { get; set; }
    public List<ShoppingCartItemDto> Items { get; set; }
    public decimal TotalAmount { get; set; }
    public int TotalItems { get; set; }
  }
}