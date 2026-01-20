namespace api.Dto.WalletAccounts.Get
{
  public class WalletTransactionDto
  {
    public int TransactionId { get; set; }
    public int WalletAccountId { get; set; }
    public decimal Amount { get; set; }
    public string TransactionType { get; set; } = string.Empty;
    public DateTime TransactionDate { get; set; }
    public string Reference { get; set; } = string.Empty;
    public decimal BalanceAfter { get; set; }
  }
}
