namespace Api.Dto.Roles
{
  using Api.Dto.RolePermissions.Get;
  using System;
  using System.Collections.Generic;

  public class RolesDto
  {
    public int RoleID { get; set; }
    public string RoleName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; }
    public DateTime UpdatedDateTime { get; set; }

    // Fix Applied: Changed from List<RolePermissions> to List<RolePermissionsDto>
    public List<RolePermissionsDto> Permissions { get; set; } = new List<RolePermissionsDto>();
  }
}