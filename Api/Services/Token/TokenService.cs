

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