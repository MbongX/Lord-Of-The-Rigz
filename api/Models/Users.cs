namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
    using System.ComponentModel.DataAnnotations.Schema;

  public class Users
  {
    [Key]
    public int UserID { get; set; }
    // Auth0 integration
    [StringLength(100)]
    public string? Auth0Id { get; set; } = string.Empty;

    [StringLength(60, MinimumLength = 3)]
    public string Firstname { get; set; } = string.Empty;
    // ADD Alias
    [NotMapped]
    public string FirstName
    {
      get => Firstname;
      set => Firstname = value;
    }
    [StringLength(60, MinimumLength = 0)]
    public string? Middlename { get; set; } = string.Empty;

    [StringLength(60, MinimumLength = 3)]
    public string Lastname { get; set; } = string.Empty;
    // ADD Alias
    [NotMapped]
    public string LastName
    {
      get => Lastname;
      set => Lastname = value;
    }
    [StringLength(13)]
    public string IDNumber { get; set; } = string.Empty;

    [StringLength(20, MinimumLength = 5)]
    public string PassportNumber { get; set; } = string.Empty;

    public DateOnly DOB { get; set; }

    [EmailAddress]
    public string EmailAddress { get; set; } = string.Empty;
    // ADD Alias
    [NotMapped]
    public string Email
    {
      get => EmailAddress;
      set => EmailAddress = value;
    }
    [Required]
    [StringLength(20, MinimumLength = 4)]
    public string EthnicGroup { get; set; } = string.Empty;

    [StringLength(6, MinimumLength = 4)]
    public string Gender { get; set; } = string.Empty;

    [Phone]
    [StringLength(10)]
    public string ContactNumber { get; set; } = string.Empty;

    [StringLength(20, MinimumLength = 8)]
    public string Username { get; set; } = string.Empty;

    [StringLength(60)]
    public string Password { get; set; } = string.Empty;

    public string AccountStatus { get; set; } = "Pending Verification";

    public DateTime CreatedDateTime { get; set; } = DateTime.Now;

    public List<RefreshToken> RefreshTokens { get; set; } = new();

    // Navigation Properties
    public List<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
  }
}