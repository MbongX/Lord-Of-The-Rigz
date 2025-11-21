namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  using System.Linq;
  using System.Threading.Tasks;
  public class WalletAccounts
  {
     [Key]
     [Column("WalletAccountID")]
     public int WalletAccountID { get; set; }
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
     // Navigation property to Users
     public required Users User { get;set; }
  }
}