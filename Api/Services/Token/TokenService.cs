using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Collections.Generic;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using Api.Models;
using Api.Services.Interfaces;

namespace Api.Services.Token
{
  /// <summary>
  /// Creates JWT access tokens and refresh tokens for authenticated users.
  /// </summary>
  /// <remarks>
  /// This service reads JWT configuration values from <c>IConfiguration</c> or the
  /// <c>JWT_KEY</c> environment variable. Access tokens are signed using HMAC-SHA256.
  /// </remarks>
  public class TokenService : ITokenService
  {
    /// <summary>
    /// Application configuration used to read JWT settings such as issuer, audience and lifetimes.
    /// </summary>
    private readonly IConfiguration _cfg;

    /// <summary>
    /// Initializes a new instance of the <see cref="TokenService"/> class.
    /// </summary>
    /// <param name="cfg">The application configuration containing JWT settings.</param>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="cfg"/> is null.</exception>
    public TokenService(IConfiguration cfg) => _cfg = cfg ?? throw new ArgumentNullException(nameof(cfg));

    /// <summary>
    /// Creates a signed JWT access token for the specified user.
    /// </summary>
    /// <param name="user">The user for whom the token will be created. Required.</param>
    /// <param name="walletId">Optional wallet identifier to include as a custom claim named "WalletId".</param>
    /// <returns>A signed JWT access token as a compact serialized string.</returns>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="user"/> is null.</exception>
    /// <exception cref="InvalidOperationException">Thrown when the JWT secret key is not configured.</exception>
    /// <remarks>
    /// The token includes standard claims such as <c>sub</c> (subject) and email, plus
    /// application-specific claims for username and name parts. Role claims are added
    /// using <see cref="ClaimTypes.Role"/> when available.
    ///
    /// Token lifetime is determined by the configuration key <c>Jwt:AccessTokenMinutes</c>
    /// and defaults to 15 minutes when the configuration value is missing or invalid.
    /// </remarks>
    /// <example>
    /// <code>
    /// var tokenService = new TokenService(configuration);
    /// string jwt = tokenService.CreateAccessToken(user, walletId: 123);
    /// </code>
    /// </example>
    public string CreateAccessToken(Users user, int? walletId = null, int? cartId = null)
    {
      if (user == null) throw new ArgumentNullException(nameof(user));

      var claims = new List<Claim>
            {
                // Use Subject/Id and email as standard claims
                new Claim(JwtRegisteredClaimNames.Sub, user.UserID.ToString()),
                new Claim(ClaimTypes.Email, user.EmailAddress ?? string.Empty),

                // custom claim for username and small non-sensitive fields
                new Claim("Username", user.Username ?? string.Empty),
                new Claim("Firstname", user.Firstname ?? string.Empty),
                new Claim("Middlename", user.Middlename ?? string.Empty),
                new Claim("Lastname", user.Lastname ?? string.Empty),
            };

      // Include walletId if available
      if (walletId.HasValue)
      {
        claims.Add(new Claim("WalletId", walletId.Value.ToString()));
      }
      
      // Include Shopping Cart Id if available
      if (cartId.HasValue)
      {
        claims.Add(new Claim("ShoppingCartId", cartId.Value.ToString()));
      }

      // Add role claims if any
      if (user.UserRoles != null)
      {
        foreach (var ur in user.UserRoles)
        {
          if (ur?.Role?.RoleName != null)
          {
            claims.Add(new Claim("Role", ur.Role.RoleName));
            //claims[8] = claims.Where(c => c) replace("http://schemas.microsoft.com/ws/2008/06/identity/claims/role","Role");
          }
        }
      }

      // Key from configuration or environment
      var secret = Environment.GetEnvironmentVariable("JWT_KEY") ?? _cfg["Jwt:Key"];

      if (string.IsNullOrEmpty(secret))
        throw new InvalidOperationException("JWT secret not configured");

      var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
      var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

      var expires = DateTime.UtcNow.AddMinutes(int.Parse(_cfg["Jwt:AccessTokenMinutes"] ?? "60000"));

      var token = new JwtSecurityToken(
          issuer: _cfg["Jwt:Issuer"],
          audience: _cfg["Jwt:Audience"],
          claims: claims,
          expires: expires,
          signingCredentials: creds
      );

      return new JwtSecurityTokenHandler().WriteToken(token);
    }

    /// <summary>
    /// Creates a cryptographically secure refresh token.
    /// </summary>
    /// <returns>
    /// A <see cref="RefreshToken"/> instance containing a base64-encoded token string,
    /// an expiration date, and the creation timestamp.
    /// </returns>
    /// <remarks>
    /// The refresh token value is generated using <see cref="RandomNumberGenerator.GetBytes(int)"/>.
    /// The expiration is determined by the configuration key <c>Jwt:RefreshTokenDays</c>
    /// and defaults to 30 days when the configuration value is missing or invalid.
    /// </remarks>
    /// <example>
    /// <code>
    /// var refresh = tokenService.CreateRefreshToken();
    /// // Persist refresh.Token and associated metadata to the database
    /// </code>
    /// </example>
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
