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
     [Required]
     public int UserID { get; set; } // FK -> Users table
     [Required]
     [Column(TypeName = "decimal(10, 2)")]
     public decimal Balance { get; set; } = 0;
     [Required]
     [Column(TypeName = "decimal(10, 2)")]
     public decimal TotalDeposits { get; set; } = 0;
     [Required]
     [Column(TypeName = "decimal(20, 2)")]
     public decimal TotalSpent { get; set; } = 0;
     public DateTime CreatedDateTime { get; set; } = DateTime.Now;
     public DateTime LastUpdatedDateTime { get; set; }
     [Required]
     [StringLength(350, MinimumLength = 10)]
     public string Description { get; set; } = string.Empty;
     // Navigation property to Users
     public required Users User { get;set; }
  }
}