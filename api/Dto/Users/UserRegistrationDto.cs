using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Dto.Users
{
    public class UserRegistrationDto
    {

        [Required(ErrorMessage ="Firstname is required")]
        [StringLength(30, MinimumLength = 2, ErrorMessage ="Firstname must be between 2 and 30 characters")]
        public string Firstname { get; set; } = string.Empty;

        [StringLength(30, ErrorMessage ="Middlename cannot exceed 30 characters")]
        public string? Middlename { get; set; } = string.Empty;

        [Required(ErrorMessage ="Lastname is required")]
        [StringLength(30, MinimumLength = 2, ErrorMessage ="Lastname must be between 2 and 30 characters")]
        public string Lastname { get; set; } = string.Empty;

        [Required(ErrorMessage ="ID/Passport Number is required")]
        [RegularExpression(@"^[a-zA-Z0-9]+$", ErrorMessage = "ID/Passport Number must be alphanumeric")]
        [StringLength(13, MinimumLength = 5, ErrorMessage ="ID/Passport Number must be between 5 and 13 characters")]
        public string IDPassportNumber { get; set; } = string.Empty;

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
        [StringLength(20, MinimumLength = 5, ErrorMessage ="Username must be between 5 and 20 characters")]
        public string Username { get; set; } = string.Empty;

        [Required(ErrorMessage ="Password is required")]
        [StringLength(24, MinimumLength = 12, ErrorMessage ="Password must be between 12 and 24 characters")]
        public string Password { get; set; } = string.Empty;
    }
}