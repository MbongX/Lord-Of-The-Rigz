using System.ComponentModel.DataAnnotations;

namespace Api.Dto.Roles.Post
{
  public class AssignRoleDto
  {
    [Required(ErrorMessage = "Role name is required")]
    [StringLength(60, MinimumLength = 2, ErrorMessage = "Rolename must be between 2 - 60 characters.")]
    public string RoleName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Description is required")]
    [StringLength(255, MinimumLength = 10,
      ErrorMessage = "Description must be great than 10 characters and less than 255 characters")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "At least one permission is required")]
    //public int PermissionID { get; set; }
    public int[] PermissionIDs { get; set; } = Array.Empty<int>();

    //[Required(ErrorMessage = "CreatedDateTime is required")]
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; } = DateTime.Now;
  }
}

