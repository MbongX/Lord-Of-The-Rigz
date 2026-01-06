namespace Api.Dto.Users
{
  using System;
  using System.ComponentModel.DataAnnotations;

  /// <summary>
  /// DTO for POST /api/users/register - Traditional registration
  /// </summary>
  public class UserLoginDto
  {

    [Required(ErrorMessage = "Email Address is required")]
    [EmailAddress(ErrorMessage = "Invalid Email Address format")]
    public string EmailAddress { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required")]
    [StringLength(60, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;

  }
}