

namespace Api.Dto.Permissions.Post
{
  using System.ComponentModel.DataAnnotations;
  public class AssignPermissionDto
  {
    //Post dto
    //public int PermissionID { get; set; }
    [Required(ErrorMessage="Permission Name is required")]
    [StringLength(55, MinimumLength = 5, ErrorMessage = "Permission name must be greater than 5 characters and no greater than 55 characters")]
    public string PermissionName { get; set; } = string.Empty;
    [Required(ErrorMessage = "Description is required")]
    [StringLength(255, MinimumLength = 5, ErrorMessage = "Description should be between 5 and 255 characters")]
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; } = DateTime.Now;
  }
}