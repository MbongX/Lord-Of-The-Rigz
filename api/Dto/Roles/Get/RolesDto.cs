namespace Api.Dto.Roles
{
  using System;
  using System.Collections.Generic;
  using Api.Models;

    public class RolesDto
  { 
    public int RoleID { get; set; }
    public string RoleName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; }
    public DateTime UpdatedDateTime { get; set; }
    public int PermissionID { get; set; } 

    //Navigation
    public List<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
  }
}