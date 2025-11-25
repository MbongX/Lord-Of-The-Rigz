namespace Api.Dto.Users
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  using System.Linq;
  using System.Threading.Tasks;
  public class UserRegistrationDto
  {

    [Required(ErrorMessage ="Firstname is required")]
    [StringLength(60, MinimumLength = 2, ErrorMessage ="Firstname must be between 2 and 30 characters")]
    public string Firstname { get; set; } = string.Empty;

    [StringLength(60, ErrorMessage ="Middlename cannot exceed 30 characters")]
    public string? Middlename { get; set; } = string.Empty;

    [Required(ErrorMessage ="Lastname is required")]
    [StringLength(60, MinimumLength = 2, ErrorMessage ="Lastname must be between 2 and 30 characters")]
    public string Lastname { get; set; } = string.Empty;

    [Required(ErrorMessage ="ID/Passport Number is required")]
    [RegularExpression(@"^[a-zA-Z0-9]+$", ErrorMessage = "ID Number must be i.e 123456...")]
    [StringLength(13, MinimumLength = 0, ErrorMessage ="ID/Passport Number must be between 5 and 13 characters")]
    public string IDNumber { get; set; } = string.Empty;
    [Required]
    [RegularExpression(@"^[0-9]+$", ErrorMessage = "ID Number must be numberic")]
    [StringLength(13, MinimumLength = 0)]
    public string PassportNumber { get; set; } = string.Empty;
    [Required(ErrorMessage ="Date of Birth is required")]
    [DataType(DataType.Date, ErrorMessage ="Invalid Date format for DOB")]
    public DateOnly DOB { get; set; }

    [Required(ErrorMessage ="Email Address is required")]
    [EmailAddress(ErrorMessage ="Invalid Email Address format")]
    public string EmailAddress { get; set; } = string.Empty;

    [Required(ErrorMessage ="Ethnic Group is required")]
    [StringLength(20,MinimumLength = 6, ErrorMessage = "Ethnic Group must be between 6 and 20 characters")]
    public string EthnicGroup { get; set; } = string.Empty;

    [Required(ErrorMessage = "Gender is required")]
    [StringLength(6,MinimumLength = 4, ErrorMessage = "Gender must be between 4 and 6 characters")]
    public string Gender { get; set; } = string.Empty;

    [Required(ErrorMessage ="Contact Number is required")]
    [Phone(ErrorMessage ="Invalid Contact Number format")]
    public string ContactNumber { get; set; } = string.Empty;

    [Required(ErrorMessage ="Username is required")]
    [RegularExpression(@"^[a-zA-Z0-9_]+$", ErrorMessage = "Username can only contain letters, numbers, and underscores")] //need to work more on the regex pattern here
    [StringLength(20, MinimumLength = 8, ErrorMessage ="Username must be between 5 and 20 characters")]
    public string Username { get; set; } = string.Empty;

    [Required(ErrorMessage ="Password is required")]
    [StringLength(60, MinimumLength = 8, ErrorMessage ="Password must be between 12 and 24 characters")]
    public string Password { get; set; } = string.Empty;
  }
}