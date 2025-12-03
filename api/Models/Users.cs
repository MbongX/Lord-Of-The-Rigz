namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  using System.Linq;
  using System.Threading.Tasks;
  public class Users
  {
    [Key]
    public int UserID { get; set; }
    [StringLength(60, MinimumLength = 3)]
    public string Firstname { get; set; } = string.Empty; 
    [StringLength(60, MinimumLength = 3)]
    public string? Middlename { get; set; } = string.Empty;
    [StringLength(60, MinimumLength = 3)]
    public string Lastname { get; set; } = string.Empty;
    [StringLength(13)]
    public string IDNumber { get; set; } = string.Empty;  
    [StringLength(20, MinimumLength = 5)]
    public string PassportNumber { get; set; } = string.Empty;
    public DateOnly DOB { get; set; }
        /*
        * public DateOnly? OptionalDate { get; set; } // Nullable DateOnly
        */
    [EmailAddress]
    public string EmailAddress { get; set; } = string.Empty;
    [Required]
    [StringLength(20, MinimumLength = 4)]
    public string EthnicGroup { get; set; } = string.Empty;
    [StringLength(6, MinimumLength = 4)]
    public string Gender { get; set; } = string.Empty;
    [Phone]
    [StringLength(10)]
    public string ContactNumber { get; set; } = string.Empty;
    [StringLength(20,MinimumLength = 8)]
    public string Username { get; set; } = string.Empty;
    //need to introduce a workaround for char data types as they
    //are not supported natively on Entity Framework as a primitive type
    //For this i will use Data Annotations -> use string with a length constraint
    //[StringLength(60, MinimumLength = 58, ErrorMessage ="git")] 
    //i'll use this for more control over my data throughout the models ? or not 
    [StringLength(60)]
    public string Password { get; set; } = string.Empty;
    public string AccountStatus { get; set; } = "Pending Verification"; 
    // Default value assigned -> this caters for the registration endpoint    
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime LastUpdatedDateTime { get; set; } = DateTime.Now;
    //Navigation Properties {1:* relationships}
    //in this case 1 user can have many roles
    //therefore to map this out we will initialize an empty list to avoid 
    //null reference issues --> plus indicate this relationship on the UserRoles Model
    public List<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
  }
}