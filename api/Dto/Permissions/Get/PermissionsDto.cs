using System.ComponentModel.DataAnnotations;

namespace Api.Dto.Permissions
{
  using System;

  public class PermissionsDto
  {

    public int PermissionID { get; set; }
    public string PermissionName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; }
    public DateTime UpdatedDateTime { get; set; }
  }
}