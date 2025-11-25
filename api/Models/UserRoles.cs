namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  public class UserRoles
  {
    [Key]
    public int UserRoleID { get; set; }
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; }
        //FK to Users
    [Required]
    public int UserID { get; set; } 
    //FK -> Users.UserID (? -> mean nullable when present and non nullable when omitted)
    //Navigation Properties -> Relationship Mapping
    // Nullable UserID? indicates optional relationship
    // Allows easy access to parent Users
  
    //FK to Roles
    [Required]
    public int RoleID { get; set; } //non nullable FK -> Roles.RoleID
                                    //establishing the many to one relationship between UserRoles and Roles

    public required Roles Role { get; set; } 
    //it's non nullable plus since UserRoles is on the multiple side of the relationship, 
    //we'll only need to navigate the roles that each UserRole is referenced to
    //--Navigation Properties -> Relationship Mapping
    // Nullable RoleID? indicates optional relationship 

    public required Users User { get; set; } 
    //since this field is a non nullable field ... 
    //i added requirement to indicate that nulls are not accepted
  }
}