namespace Api.Dto.Permissions.Post
{
  public class AssignWalletAccounDto
  {
    //Post dto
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