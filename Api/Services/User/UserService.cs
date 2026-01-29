using Api.Data;
using Api.Dto.Users;
using Api.Models;
using Api.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace Api.Services.User
{
  public class UserService : IUserService
  {
    private readonly ApplicationDBContext _context;
    private readonly PasswordServices _passwordServices;

    public UserService(ApplicationDBContext context, PasswordServices passwordServices)
    {
      _context = context;
      _passwordServices = passwordServices;
    }

    public async Task<Users?> CreateUserAsync(UserRegistrationDto dto)
    {
      // Basic uniqueness checks
      if (await _context.Users.AnyAsync(u => u.Username == dto.Username || u.EmailAddress == dto.EmailAddress || u.IDNumber == dto.IDNumber || u.PassportNumber == dto.PassportNumber))
      {
        return null;
      }

      var hashed = _passwordServices.HashPassword(dto.Password);

      var user = new Users
      {
        Username = dto.Username,
        Password = hashed,
        Firstname = dto.Firstname,
        Middlename = dto.Middlename ?? string.Empty,
        Lastname = dto.Lastname,
        IDNumber = dto.IDNumber,
        PassportNumber = dto.PassportNumber,
        DOB = dto.DOB,
        EmailAddress = dto.EmailAddress,
        EthnicGroup = dto.EthnicGroup,
        Gender = dto.Gender,
        ContactNumber = dto.ContactNumber,
        AccountStatus = "Pending Verification",
        CreatedDateTime = DateTime.UtcNow
      };

      _context.Users.Add(user);
      await _context.SaveChangesAsync();
      return user;
    }

    public Task<Users?> GetByIdAsync(int id)
    {
      return _context.Users
        .Include(u => u.UserRoles)
        .ThenInclude(ur => ur.Role)
        .Include(u => u.RefreshTokens)
        .FirstOrDefaultAsync(u => u.UserID == id);
    }

    public Task<Users?> GetByEmailAsync(string email)
    {
      return _context.Users
        .Include(u => u.UserRoles)
        .ThenInclude(ur => ur.Role)
        .Include(u => u.RefreshTokens)
        .FirstOrDefaultAsync(u => u.EmailAddress == email);
    }

    public async Task SaveRefreshTokenAsync(int userId, RefreshToken token)
    {
      token.UserID = userId;
      _context.RefreshTokens.Add(token);
      await _context.SaveChangesAsync();
    }

    public Task<RefreshToken?> GetRefreshTokenAsync(string token)
    {
      return _context.RefreshTokens
        .Include(rt => rt.User)
        .FirstOrDefaultAsync(rt => rt.Token == token);
    }

    public async Task RevokeRefreshTokenAsync(string token)
    {
      var rt = await _context.RefreshTokens.FirstOrDefaultAsync(r => r.Token == token);
      if (rt == null) return;
      rt.Revoked = true;
      await _context.SaveChangesAsync();
    }
  }
}
