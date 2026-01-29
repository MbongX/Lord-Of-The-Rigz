using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Dto.WalletAccounts.Post
{
  public class AssignWalletAccountDto
  {
    //public int WalletAccountID { get; set; }
    public int UserID { get; set; }
    // ADD ALIAS for controller compatibility
    [NotMapped]
    public int UserId
    {
      get => UserID;
      set => UserID = value;
    }
    public decimal Balance { get; set; }
    public decimal TotalDeposits { get; set; } = 0;
    public decimal TotalSpent { get; set; } = 0;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime LastUpdatedDateTime { get; set; } = DateTime.Now;
    public string Description { get; set; } = "Account Creation";

  }
}
