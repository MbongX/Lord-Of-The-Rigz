using Api.Dto.UserRoles;

namespace Api.Dto.Users
{
  using System;

  /// <summary>
  /// Data Transfer Object for GET endpoints
  /// Excludes Auth0Id for security
  /// </summary>
  public class UsersDto
  {
    public int UserID { get; set; }
    public string Firstname { get; set; } = string.Empty;
    public string? Middlename { get; set; } = string.Empty;
    public string Lastname { get; set; } = string.Empty;
    public string IDNumber { get; set; } = string.Empty;
    public string PassportNumber { get; set; } = string.Empty;
    public DateOnly DOB { get; set; }
    public string EmailAddress { get; set; } = string.Empty;
    public string EthnicGroup { get; set; } = string.Empty;
    public string Gender { get; set; } = string.Empty;
    public string ContactNumber { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    [Obsolete("Should not be exposed in API responses")]
    public string Password { get; set; } = string.Empty;
    public string AccountStatus { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } 
    public DateTime LastUpdatedDateTime { get; set; }

    public List<UserRolesDto> Roles { get; set; }
  }
}


/*
namespace Api.Dto.Users

{
  using System;

  public class UsersDto
  {
    //For Get Operations
    public int UserID { get; set; }
    public string Firstname { get; set; } = string.Empty;
    public string? Middlename { get; set; } = string.Empty;
    public string Lastname { get; set; } = string.Empty;
    public string IDNumber { get; set; } = string.Empty;
    public string PassportNumber { get; set; } = string.Empty;
    public DateOnly DOB { get; set; }
    public string EmailAddress { get; set; } = string.Empty;
    public string EthnicGroup { get; set; } = string.Empty;
    public string Gender { get; set; } = string.Empty;
    public string ContactNumber { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string AccountStatus { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime LastUpdatedDateTime { get; set; } = DateTime.Now;
  }
}
*/