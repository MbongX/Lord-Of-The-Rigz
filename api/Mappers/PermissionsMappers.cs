
namespace Api.Mappers
{
  using Api.Dto.Permissions;
  using Api.Dto.Permissions.Post;
  using Api.Dto.Permissions.Put;
  using Api.Models;

  public static class PermissionsMappers
  {
    //Get Mapper
    public static PermissionsDto ToPermissionsDto (this Permissions permissionModel)
    {
      return new PermissionsDto
      {
        PermissionID = permissionModel.PermissionID,
        PermissionName = permissionModel.PermissionName,
        Description = permissionModel.Description,
        CreatedDateTime = permissionModel.CreatedDateTime,
        UpdatedDateTime = permissionModel.UpdatedDateTime
      };
    }

    //Post Mappers
    public static Permissions ToAssignPermissonDto (this AssignPermissionDto assignModel)
    {
      return new Permissions
      {
        PermissionName = assignModel.PermissionName,
        Description = assignModel.Description,
        CreatedDateTime = assignModel.CreatedDateTime,
        UpdatedDateTime = assignModel.UpdatedDateTime

      };
    }

    //Put Mappers
    public static Permissions ToUpdatePermissionsDto(this UpdatePermissionsDto updateModel)
    {
      return new Permissions
      {
        PermissionName = updateModel.PermissionName,
        Description = updateModel.Description,
        UpdatedDateTime = updateModel.UpdatedDateTime
      };
    }

    //Patch Mapper
  }
}