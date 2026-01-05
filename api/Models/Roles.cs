namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;

  public class Roles
  {
    [Key]
    public int RoleID { get; set; }
    //FK to Permissions
    //[ForeignKey(nameof(PermissionID))]
    //public int PermissionID { get; set; }
    public string RoleName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; } = DateTime.Now;

    // non-nullable navigation property to Permissions    
    public List<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
    public List<RolePermissions> RolePermissions { get; set; } = new List<RolePermissions>();
    // Navigation property to establish one-to-many relationship with permissions

    //[ForeignKey(nameof(PermissionID))]
    //public Permissions Permissions { get; set; }
    //Removed Permissions as I am adding the RolePermission Junction table
  }
}