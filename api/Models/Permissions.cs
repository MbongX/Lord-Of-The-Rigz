namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;

  public class Permissions
  {
    [Key]
    public int PermissionID { get; set; }
    public string PermissionName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; }

    //Naviation Properties
    public List<RolePermissions> RolePermissions { get; set; } = new List<RolePermissions>();
  }
}