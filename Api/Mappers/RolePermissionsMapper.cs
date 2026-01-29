using Api.Dto.RolePermissions.Get;
using Api.Dto.RolePermissions.Post;
using Api.Dto.RolePermissions.Put;
using Api.Models;
using System.Linq;

namespace Api.Mappers
{
  public static class RolePermissionsMappers
  {
    /// <summary>
    /// Maps RolePermissions model to RolePermissionsDto (Get response)
    /// </summary>
    public static RolePermissionsDto ToRolePermissionsDto(this RolePermissions rolePermission)
    {
      return new RolePermissionsDto
      {
        RolePermissionID = rolePermission.RolePermissionID,
        RoleID = rolePermission.RoleID,
        PermissionID = rolePermission.PermissionID,
        PermissionName = rolePermission.Permissions?.PermissionName ?? string.Empty,
        Description = rolePermission.Permissions?.Description ?? string.Empty,
        CreatedDateTime = rolePermission.CreatedDateTime,
        UpdatedDateTime = rolePermission.UpdatedDateTime
      };
    }

    /// <summary>
    /// Maps CreateRolePermissionsDto to RolePermissions model
    /// Requires Role and Permissions objects to satisfy required members
    /// </summary>
    public static RolePermissions ToRolePermissionsModel(
      this CreateRolePermissionsDto createDto,
      Roles role,
      Permissions permission)
    {
      return new RolePermissions
      {
        RoleID = createDto.RoleID,
        PermissionID = createDto.PermissionID,
        Role = role,
        Permissions = permission,
        CreatedDateTime = createDto.CreatedDateTime,
        UpdatedDateTime = createDto.UpdatedDateTime
      };
    }

    /// <summary>
    /// Maps UpdateRolePermissionsDto to existing RolePermissions model
    /// </summary>
    public static RolePermissions ToRolePermissionsModel(
      this UpdateRolePermissionsDto updateDto,
      RolePermissions existingRolePermission,
      Roles role,
      Permissions permission)
    {
      existingRolePermission.RoleID = updateDto.RoleID;
      existingRolePermission.PermissionID = updateDto.PermissionID;
      existingRolePermission.Role = role;
      existingRolePermission.Permissions = permission;
      existingRolePermission.UpdatedDateTime = updateDto.UpdatedDateTime;

      return existingRolePermission;
    }

    /// <summary>
    /// Maps list of RolePermissions models to list of RolePermissionsDtos
    /// </summary>
    public static List<RolePermissionsDto> ToRolePermissionsDtoList(
      this IEnumerable<RolePermissions> rolePermissions)
    {
      return rolePermissions
        .Select(rp => rp.ToRolePermissionsDto())
        .ToList();
    }
  }
}
