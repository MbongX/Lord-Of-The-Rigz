namespace Api.Models
{
  using System;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;

  public class WalletAccounts
  {
    [Key]
    [Column("WalletAccountID")]
    public int WalletAccountID { get; set; }
    [NotMapped]
    public int Id
    {
      get => WalletAccountID;
      set => WalletAccountID = value;
    }


    public int UserID { get; set; } // FK -> Users table


    [Column(TypeName = "decimal(20, 2)")]
    public decimal Balance { get; set; }

    [Column(TypeName = "decimal(20, 2)")]
    public decimal TotalDeposits { get; set; }

    [Column(TypeName = "decimal(20, 2)")]
    public decimal TotalSpent { get; set; }

    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    
    public DateTime LastUpdatedDateTime { get; set; }


    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = "Active";

    // Navigation property to Users
    public Users User { get; set; }

    // Navigation property to ShoppingCart (ONE-TO-ONE)
    public ShoppingCarts? ShoppingCart { get; set; }
  }
}