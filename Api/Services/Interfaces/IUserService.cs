using Api.Dto.Users;
using Api.Models;

namespace Api.Services.Interfaces
{
  public interface IUserService
  {
    Task<Users?> CreateUserAsync(UserRegistrationDto registerDto);
    Task<Users?> GetByIdAsync(int id);
    Task<Users?> GetByEmailAsync(string email);
    Task SaveRefreshTokenAsync(int userId, RefreshToken token);
    Task<RefreshToken?> GetRefreshTokenAsync(string token);
    Task RevokeRefreshTokenAsync(string token);
  }
}
