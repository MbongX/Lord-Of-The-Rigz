namespace Api.Dto.UserRoles
{
  using System;
  using Api.Models;

    public class UserRolesDto
  {
    public int UserRoleID { get; set; }
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; }
    public int UserID { get; set; } 
    public int RoleID { get; set; }
    public required Roles Role { get; set; } 
    public required Users User { get; set; } 
  }
}