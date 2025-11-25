namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.Linq;
  using System.Threading.Tasks;

  public class Roles
  {
    [Key]
    public int RoleID { get; set; }
    [Required]
    public string RoleName { get; set; } = string.Empty;
    [Required]
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; } = DateTime.Now;
    //FK to Permissions
    public int PermissionID { get; set; } 
    // Non-nullable FK -> Permissions.PermissionID
    public List<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
    // Navigation property to establish one-to-many relationship with permissions
    public required Permissions Permissions { get; set; } 
    // non-nullable navigation property to Permissions    
  }
}