namespace Api.Dto.Roles
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
    using Api.Models;

    public class RolesDto
  {
        
    public int RoleID { get; set; }
    public string RoleName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; }
    public DateTime UpdatedDateTime { get; set; }
    public int PermissionID { get; set; } 
    public List<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
    public required Permissions Permissions { get; set; } 
  }
}