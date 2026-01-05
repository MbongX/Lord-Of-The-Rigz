using System.ComponentModel.DataAnnotations;

namespace Api.Dto.Roles.Put
{
  public class UpdateRolesDto
  {
    [Required(ErrorMessage = "Role ID is required")]
    public int RoleID { get; set; }

    [Required(ErrorMessage = "Role name is required")]
    [StringLength(60, MinimumLength = 2, ErrorMessage = "Role name must be between 2-60 characters")]
    public string RoleName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required")]
    [StringLength(255, MinimumLength = 10, ErrorMessage = "Description must be between 10-255 characters")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "At least one permission is required")]
    public int[] PermissionIDs { get; set; } = Array.Empty<int>();

    public DateTime UpdatedDateTime { get; set; } = DateTime.Now;
  }
}