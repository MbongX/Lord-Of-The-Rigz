namespace Api.Models
{
  using System;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  public class RolePermissions
  {
    [Key]
    public int RolePermissionID { get; set; }

    [ForeignKey(nameof(RoleID))]
    public int RoleID { get; set; }

    [ForeignKey(nameof(PermissionID))]
    public int PermissionID { get; set; }

    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; } = DateTime.Now;

    //FK Navigation
    public required Roles Role { get; set; }
    public required Permissions Permissions { get; set; }
  }
}
