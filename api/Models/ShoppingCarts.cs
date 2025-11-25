namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  using System.Linq;
  using System.Security;
  using System.Threading.Tasks;

  public class ShoppingCarts
  {
      [Key]
      public int ShoppingCartID { get; set; }
      [Required]
      public int WalletAccountID { get; set; } 
      //FK -> WalletAccounts.WalletAccountIS
      //public int UserID { get; set; } //FK -> Users.UserID | No longer needed
      
      [Required]
      public int ProductID { get; set; } //FK ->Products.ProductID
      [Required]
      public int Quantity { get; set; }
      [Required]
      [Column(TypeName = "decimal(10,2)")]
      public decimal UnitPrice { get; set; }
      [Required]
      public string CartStatus { get; set; } = string.Empty;
      public DateTime CreatedDateTime { get; set; } = DateTime.Now;
      //Navigation Properties

      public required Products Product { get; set; }

      public required WalletAccounts WalletAccount { get; set; }
  }
}