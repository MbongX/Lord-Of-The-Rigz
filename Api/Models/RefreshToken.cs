using System;
using System.ComponentModel.DataAnnotations;

namespace Api.Models
{
  public class RefreshToken
  {
    [Key]
    public int RefreshTokenID { get; set; }
    public string Token { get; set; } = string.Empty;
    public DateTime Expires { get; set; }
    public bool Revoked { get; set; } = false;
    public DateTime CreatedDateTime { get; set; } = DateTime.UtcNow;

    // FK
    public int UserID { get; set; }
    public Users User { get; set; } = null!;
  }
}
