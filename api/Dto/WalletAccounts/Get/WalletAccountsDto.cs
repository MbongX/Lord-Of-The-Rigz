namespace api.Dto.WalletAccounts.Get
{
  public class WalletAccountsDto
  {
    //Get dto
    public int WalletAccountID { get; set; }
    public int UserID { get; set; }
    public decimal Balance { get; set; }
    public decimal TotalDeposits { get; set; }
    public decimal TotalSpent { get; set; }
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime LastUpdatedDateTime { get; set; }
    public string Description { get; set; } = string.Empty;
  }
}
