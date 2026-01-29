using System;
using System.ComponentModel.DataAnnotations;

namespace Api.Dto.RolePermissions.Post
{
  public class CreateRolePermissionsDto
  {
    [Required(ErrorMessage = "RoleID is required")]
    [Range(1, int.MaxValue, ErrorMessage = "RoleID must be a positive number")]
    public int RoleID { get; set; }

    [Required(ErrorMessage = "PermissionID is required")]
    [Range(1, int.MaxValue, ErrorMessage = "PermissionID must be a positive number")]
    public int PermissionID { get; set; }

    [Required(ErrorMessage = "PermissionName is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "PermissionName must be between 2-100 characters")]
    public string PermissionName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required")]
    [StringLength(255, MinimumLength = 10, ErrorMessage = "Description must be between 10-255 characters")]
    public string Description { get; set; } = string.Empty;

    //[Required(ErrorMessage = "CreatedDateTime is required")]
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;

    //[Required(ErrorMessage = "UpdatedDateTime is required")]
    public DateTime UpdatedDateTime { get; set; } = DateTime.Now;
  }
}