namespace Api.Dto.WalletAccounts.Post
{
  public class AssignWalletAccountDto
  {
    //public int WalletAccountID { get; set; }
    public int UserID { get; set; }
    public decimal Balance { get; set; }
    public decimal TotalDeposits { get; set; } = 0;
    public decimal TotalSpent { get; set; } = 0;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime LastUpdatedDateTime { get; set; } = DateTime.Now;
    public string Description { get; set; } = "Account Creation";

  }
}
