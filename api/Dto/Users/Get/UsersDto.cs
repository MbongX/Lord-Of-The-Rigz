namespace Api.Dto.Users
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  using System.Linq;
  using System.Threading.Tasks;
    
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