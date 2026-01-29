using System.ComponentModel.DataAnnotations;

namespace Api.Dto.UserRoles.Post
{
  public class AssignUserRolesDto
  {
    [Required(ErrorMessage = "UserID is required")]
    public int UserID { get; set; }

    [Required(ErrorMessage = "RoleID is required")]
    public int RoleID { get; set; }
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; } = DateTime.Now;
  }
}
