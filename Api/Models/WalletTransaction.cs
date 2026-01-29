namespace Api.Models
{
  using System;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;

  public class WalletTransaction
  {
    [Key]
    public int TransactionId { get; set; }

    public int WalletAccountId { get; set; }

    [ForeignKey("WalletAccountId")]
    public WalletAccounts WalletAccount { get; set; }

    [Column(TypeName = "decimal(20, 2)")]
    public decimal Amount { get; set; }

    [Required]
    [StringLength(50)]
    public string TransactionType { get; set; } = string.Empty; // Credit, Debit

    public DateTime TransactionDate { get; set; } = DateTime.UtcNow;

    [StringLength(255)]
    public string? Reference { get; set; } = string.Empty;

    [Column(TypeName = "decimal(20, 2)")]
    public decimal BalanceAfter { get; set; }
  }
}
