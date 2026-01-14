using Api.Models;

namespace Api.Services.Interfaces
{
  public interface ITokenService
  {
    string CreateAccessToken(Users user, int? walletId = null, int? cartId = null);
    RefreshToken CreateRefreshToken();
  }
}
