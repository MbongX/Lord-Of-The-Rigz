
namespace Api.Mappers
{
  using Api.Dto.Roles;
  using Api.Dto.Roles.Post;
  using Api.Models;

  public static class RolesMappers
  {
    //Get Mapper
    public static RolesDto ToRolesDto(this Roles fetchRolesModel)
    {
      return new RolesDto
      {
        //return props
        RoleID = fetchRolesModel.RoleID,
        RoleName = fetchRolesModel.RoleName,
        Description = fetchRolesModel.Description,
        CreatedDateTime = fetchRolesModel.CreatedDateTime,
        UpdatedDateTime = fetchRolesModel.UpdatedDateTime,
        PermissionID = fetchRolesModel.PermissionID
      };
    }

    //Post Mapper
    public static Roles ToAssignRolesDto(this AssignRoleDto assignDto)
    {
      return new Roles
      {
        RoleName = assignDto.RoleName,
        Description = assignDto.Description,
        CreatedDateTime = assignDto.CreatedDateTime,
        UpdatedDateTime = assignDto.UpdatedDateTime,
        PermissionID = assignDto.PermissionID
      };
    }
    //Put Mapper

    //Patch Mapper

  }
}