using Api.Dto.UserRoles;
using Api.Models;
using System.Linq;

namespace Api.Mappers
{
  public static class UserRolesMappers
  {
    public static UserRolesDto ToUserRolesDto(this UserRoles userRoles)
    {
      return new UserRolesDto
      {
        UserRoleID = userRoles.UserRoleID,
        UserID = userRoles.UserID,
        RoleID = userRoles.RoleID,
        CreatedDateTime = userRoles.CreatedDateTime,
        UpdatedDateTime = userRoles.UpdatedDateTime,
        //UserName = userRoles.User?.Username ?? string.Empty,
        //UserEmail = userRoles.User?.EmailAddress ?? string.Empty,
        Role = userRoles.Role?.RoleName ?? string.Empty,
      };
    }
  }
}