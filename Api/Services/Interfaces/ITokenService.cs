using Api.Models;

namespace Api.Services.Interfaces
{
  public interface ITokenService
  {
    string CreateAccessToken(Users user);
    RefreshToken CreateRefreshToken();
  }
}
