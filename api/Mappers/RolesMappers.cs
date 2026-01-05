
using Api.Dto.RolePermissions.Get;

namespace Api.Mappers
{
  using Api.Dto.Roles;
  using Api.Dto.Roles.Post;
  using Api.Dto.Roles.Put;
  using Api.Models;

  public static class RolesMappers
  {

      public static RolesDto ToRolesDto(this Roles role)
      {
        return new RolesDto
        {
          RoleID = role.RoleID,
          RoleName = role.RoleName,
          Description = role.Description,
          CreatedDateTime = role.CreatedDateTime,
          UpdatedDateTime = role.UpdatedDateTime,
          Permissions = role.RolePermissions?
                .Select(rp => new RolePermissionsDto
                {
                  RolePermissionID = rp.RolePermissionID,
                  RoleID = rp.RoleID,
                  PermissionID = rp.PermissionID,
                  PermissionName = rp.Permissions?.PermissionName ?? string.Empty,
                  Description = rp.Permissions?.Description ?? string.Empty,
                  CreatedDateTime = rp.CreatedDateTime,
                  UpdatedDateTime = rp.UpdatedDateTime
                })
                .ToList() ?? new List<RolePermissionsDto>()
        };
      }

      public static Roles ToRolesModel(this AssignRoleDto assignDto)
      {
        return new Roles
        {
          RoleName = assignDto.RoleName,
          Description = assignDto.Description,
          CreatedDateTime = assignDto.CreatedDateTime,
          UpdatedDateTime = assignDto.UpdatedDateTime
        };
      }

      public static Roles ToRolesModel(this UpdateRolesDto updateDto, Roles existingRole)
      {
        existingRole.RoleName = updateDto.RoleName;
        existingRole.Description = updateDto.Description;
        existingRole.UpdatedDateTime = updateDto.UpdatedDateTime;
        return existingRole;
      }
    }
  }
