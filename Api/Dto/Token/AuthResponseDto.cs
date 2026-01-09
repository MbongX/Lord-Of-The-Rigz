namespace Api.Dto.Token
{
  using Api.Dto.Users;
  using api.Dto.WalletAccounts.Get;

  public class AuthResponseDto
  {
    public string Token { get; set; } = string.Empty;
    public string RefreshToken { get; set; } = string.Empty;
    public UserSummaryDto User { get; set; } = new UserSummaryDto();
    public WalletAccountsDto? Wallet { get; set; }
    public bool WalletAssigned { get; set; } = false;
  }
}
