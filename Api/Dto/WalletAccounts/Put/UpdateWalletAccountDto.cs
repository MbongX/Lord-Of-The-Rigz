namespace Api.Dto.WalletAccounts.Put
{
  using System.ComponentModel.DataAnnotations;

  public class UpdateWalletAccountDto
  {
    //Update Dto
    public int WalletAccountID { get; set; }
    public int UserID { get; set; } // FK -> Users table
    [Required]
    public decimal Balance { get; set; }
    [Required]
    public decimal TotalDeposits { get; set; }
    [Required]
    public decimal TotalSpent { get; set; }
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime LastUpdatedDateTime { get; set; }
    [Required]
    [StringLength(255, MinimumLength = 3)]
    public string Description { get; set; } = string.Empty;

    [StringLength(50)]
    public string? Status { get; set; }
  }
}
