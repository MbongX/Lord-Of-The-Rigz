namespace Api.Dto.Users
{
  using System;
  using System.ComponentModel.DataAnnotations;

  /// <summary>
  /// DTO for POST /api/users/register - Traditional registration
  /// </summary>
  public class UserRegistrationDto
  {
    [Required(ErrorMessage = "Firstname is required")]
    [StringLength(60, MinimumLength = 3)]
    public string Firstname { get; set; } = string.Empty;

    [StringLength(60, MinimumLength = 0)]
    public string? Middlename { get; set; } = string.Empty;

    [Required(ErrorMessage = "Lastname is required")]
    [StringLength(60, MinimumLength = 3)]
    public string Lastname { get; set; } = string.Empty;

    [Required(ErrorMessage = "ID Number is required")]
    [StringLength(13, MinimumLength = 13)]
    [RegularExpression(@"^[0-9]+$", ErrorMessage = "ID Number must be numeric")]
    public string IDNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Passport Number is required")]
    [StringLength(20, MinimumLength = 5)]
    [RegularExpression(@"^[a-zA-Z0-9]+$", ErrorMessage = "Passport Number must be alphanumeric")]
    public string PassportNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Date of Birth is required")]
    [DataType(DataType.Date)]
    public DateOnly DOB { get; set; }

    [Required(ErrorMessage = "Email Address is required")]
    [EmailAddress(ErrorMessage = "Invalid Email Address format")]
    public string EmailAddress { get; set; } = string.Empty;

    [Required(ErrorMessage = "Ethnic Group is required")]
    [StringLength(20, MinimumLength = 6)]
    public string EthnicGroup { get; set; } = string.Empty;

    [Required(ErrorMessage = "Gender is required")]
    [StringLength(6, MinimumLength = 4)]
    public string Gender { get; set; } = string.Empty;

    [Required(ErrorMessage = "Contact Number is required")]
    [Phone(ErrorMessage = "Invalid Contact Number format")]
    public string ContactNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "Username is required")]
    [StringLength(20, MinimumLength = 5)]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage = "Password is required")]
    [StringLength(60, MinimumLength = 8)]
    public string Password { get; set; } = string.Empty;

    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    //public DateTime UpdatedDateTime { get; set; } = DateTime.Now;
  }
}


/*
namespace Api.Dto.Users
{
  using System;
  using System.ComponentModel.DataAnnotations;

  public class UserRegistrationDto
  {
    [Required(ErrorMessage ="Firstname is required")]
    [StringLength(60, MinimumLength = 3, ErrorMessage = 
      "Firstname must be between 2 and 30 characters")]
    public string Firstname { get; set; } = string.Empty;

    [StringLength(60, MinimumLength = 0, ErrorMessage = 
      "Middlename cannot exceed 30 characters")]
    public string? Middlename { get; set; } = string.Empty;

    [Required(ErrorMessage ="Lastname is required")]
    [StringLength(60, MinimumLength = 3, ErrorMessage = 
      "Lastname must be between 2 and 30 characters")]
    public string Lastname { get; set; } = string.Empty;
    [StringLength(13, ErrorMessage = "ID Number must be 13 characters")]
    [RegularExpression(@"^[0-9]+$", ErrorMessage = "ID Number must be in numeric form")]
    public string IDNumber { get; set; } = string.Empty;
    [StringLength(20,MinimumLength = 5)]
    [RegularExpression(@"^[a-zA-Z0-9]+$", ErrorMessage = "Passport Number must be alphanumeric")]
    public string PassportNumber { get; set; } = string.Empty;

    [Required(ErrorMessage ="Date of Birth is required")]
    [DataType(DataType.Date, ErrorMessage ="Invalid Date format for DOB")]
    public DateOnly DOB { get; set; }

    [Required(ErrorMessage = "Email Address is required")]
    [EmailAddress(ErrorMessage = "Invalid Email Address format")]
    public string EmailAddress { get; set; } = string.Empty;

    [Required(ErrorMessage ="Ethnic Group is required")]
    [StringLength(20,MinimumLength = 6, ErrorMessage = "Ethnic Group must be " +
      "between 6 and 20 characters")]
    public string EthnicGroup { get; set; } = string.Empty;

    [Required(ErrorMessage = "Gender is required")]
    [StringLength(6,MinimumLength = 4, ErrorMessage = "Gender must be between 4 " +
      "and 6 characters")]
    public string Gender { get; set; } = string.Empty;

    [Required(ErrorMessage ="Contact Number is required")]
    [Phone(ErrorMessage ="Invalid Contact Number format")]
    public string ContactNumber { get; set; } = string.Empty;

    [Required(ErrorMessage ="Username is required")]
    [StringLength(20, MinimumLength = 5, ErrorMessage = "Username must be between 5 and" +
      " 20 characters")]
    //[RegularExpression(
    //  @"^(?=.{8,20}$)(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':""\\|,.<>\/?])
    //  (?!.*\s).*$", ErrorMessage =
    //  "At least 1 uppercase letter,\nAt least 1 lowercase letter,\nAt least 1 digit," +
    //  "\nAt least 1 special character,\nNo whitespace"
    //  )] //need to work more on the regex pattern here
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage ="Password is required")]
    //[StringLength(60, MinimumLength = 58, ErrorMessage ="Password must be between 12 and 24 characters")]
    public string Password { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime LastUpdatedDateTime { get; set; } = DateTime.Now;
  }
}
*/