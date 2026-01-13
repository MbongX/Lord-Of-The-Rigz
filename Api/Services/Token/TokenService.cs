using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using Api.Models;
using Api.Services.Interfaces;

namespace Api.Services.Token
{
  /// <summary>
  /// Creates JWT access tokens with standard and application-specific claims.
  /// </summary>

  public class TokenService : ITokenService
  {
    private readonly IConfiguration _cfg;
    public TokenService(IConfiguration cfg) => _cfg = cfg;

    /// <summary>
    /// Create a JWT access token. Accepts optional walletId to include in claims.
    /// Returns a signed JWT string.
    /// </summary>

    public string CreateAccessToken(Users user, int? walletId = null)

    {
      var claims = new List<Claim>
      {
        // Use Subject/Id and email as standard claims
        new Claim(JwtRegisteredClaimNames.Sub, user.UserID.ToString()),
        new Claim(ClaimTypes.Email, user.EmailAddress ?? string.Empty),

        //custom claim for username and small non-sensitive fields
        new Claim("Username", user.Username ?? string.Empty),
        new Claim("Firstname", user.Firstname ?? string.Empty),
        new Claim("Middlename", user.Middlename ?? string.Empty),
        new Claim("Lastname", user.Lastname ?? string.Empty),
      };

      //Include walletId if available
      if (walletId.HasValue)
      {
        claims.Add(new Claim("WalletId", walletId.Value.ToString()));
      }

      // Add role claims if any
      if (user.UserRoles != null)
      {
        foreach (var ur in user.UserRoles)
        {
          if (ur?.Role?.RoleName != null)
          {
            claims.Add(new Claim(ClaimTypes.Role, ur.Role.RoleName));
          }
        }
      }

      // Key from configuration
      var secret = Environment.GetEnvironmentVariable("JWT_KEY") ?? _cfg["Jwt:Key"];

      if (string.IsNullOrEmpty(secret))
        throw new InvalidOperationException("JWT secret not configured");

      var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
      var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

      var expires = DateTime.UtcNow.AddMinutes(int.Parse(_cfg["Jwt:AccessTokenMinutes"] ?? "15"));

      var token = new JwtSecurityToken(
        issuer: _cfg["Jwt:Issuer"],
        audience: _cfg["Jwt:Audience"],
        claims: claims,
        expires: expires,
        signingCredentials: creds
      );

      return new JwtSecurityTokenHandler().WriteToken(token);

    }

    public RefreshToken CreateRefreshToken()
    {
      var randomBytes = RandomNumberGenerator.GetBytes(64);
      return new RefreshToken
      {
        Token = Convert.ToBase64String(randomBytes),
        Expires = DateTime.UtcNow.AddDays(int.Parse(_cfg["Jwt:RefreshTokenDays"] ?? "30")),
        CreatedDateTime = DateTime.UtcNow
      };
    }

  }
}







/*

namespace Api.Services.Token
{
  using System.Security.Claims;
  using System.Security.Cryptography;
  using System.Text;
  using Microsoft.Extensions.Configuration;
  using Microsoft.IdentityModel.Tokens;
  using System.IdentityModel.Tokens.Jwt;
  using Api.Models;
  using Api.Services.Interfaces;

  public class TokenService : ITokenService
  {
    private readonly IConfiguration _cfg; public TokenService(IConfiguration cfg) => _cfg = cfg; public string CreateAccessToken(Users user)
    {
      var claims = new List<Claim> {
        new Claim(JwtRegisteredClaimNames.Sub,
        user.UserID.ToString()),
        new Claim(ClaimTypes.Email, user.EmailAddress),
        new Claim("username", user.Username ?? string.Empty)

      };

      // Add role claims
      if (user.UserRoles != null)
      {
        foreach (var ur in user.UserRoles)
        {
          if (ur?.Role?.RoleName != null)
            claims.Add(new Claim(ClaimTypes.Role, ur.Role.RoleName));
        }
      }
      var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(Environment.GetEnvironmentVariable("JWT_KEY") ?? _cfg["Jwt:Key"]));
      var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
      var expires = DateTime.Now.AddMinutes(int.Parse(_cfg["Jwt:AccessTokenMinutes"] ?? "15"));
      var token = new JwtSecurityToken(
        issuer: _cfg["Jwt:Issuer"],
        audience: _cfg["Jwt:Audience"],
        claims: claims,
        expires: expires,
        signingCredentials: creds
        );
      return new JwtSecurityTokenHandler().WriteToken(token);
    }



    public RefreshToken CreateRefreshToken()
    {
      var randomBytes = RandomNumberGenerator.GetBytes(64);

      return new RefreshToken {
        Token = Convert.ToBase64String(randomBytes),
        Expires = DateTime.UtcNow.AddDays(int.Parse(_cfg["Jwt:RefreshTokenDays"] ?? "30")),
        CreatedDateTime = DateTime.UtcNow };
    }
  }
}
*/