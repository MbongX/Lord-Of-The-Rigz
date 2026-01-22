namespace Api.Dto.UserRoles
{
  using System;
  using Api.Models;

  public class UserRolesDto
  {
    public int UserRoleID { get; set; }
    public DateTime CreatedDateTime { get; set; }
    public DateTime UpdatedDateTime { get; set; }
    public int UserID { get; set; }
    public int RoleID { get; set; }
    public string Role { get; set; } = string.Empty;
  }
}