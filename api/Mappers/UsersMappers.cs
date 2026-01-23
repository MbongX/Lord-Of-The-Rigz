using Api.Dto.UserRoles;
using Api.Dto.Users.Patch;

namespace Api.Mappers
{
  using Api.Dto.Users;
  using Api.Dto.Users.Put;
  using Api.Models;

  /// <summary>
  /// Extension methods for mapping between Users model and DTOs
  /// </summary>
  public static class UsersMappers
  {
    /// <summary>
    /// Maps Users model to UsersDto for GET endpoints
    /// Excludes Auth0Id for security
    /// </summary>
    public static UsersDto ToUserDto(this Users usersModel)
    {
      return new UsersDto
      {
        UserID = usersModel.UserID,
        Firstname = usersModel.Firstname,
        Middlename = usersModel.Middlename,
        Lastname = usersModel.Lastname,
        IDNumber = usersModel.IDNumber,
        PassportNumber = usersModel.PassportNumber,
        DOB = usersModel.DOB,
        EmailAddress = usersModel.EmailAddress,
        EthnicGroup = usersModel.EthnicGroup,
        Gender = usersModel.Gender,
        ContactNumber = usersModel.ContactNumber,
        Username = usersModel.Username,
        Password = usersModel.Password,
        AccountStatus = usersModel.AccountStatus,
        CreatedDateTime = usersModel.CreatedDateTime,
        Roles = usersModel.UserRoles
          .Select(ur => new UserRolesDto
          {
            UserRoleID = ur.UserRoleID,
            UserID = ur.UserID,
            RoleID = ur.RoleID,
            CreatedDateTime = ur.CreatedDateTime,
            UpdatedDateTime = ur.UpdatedDateTime,
            Role = ur.Role?.RoleName,
          })
          .ToList()
      };
    }



    /// <summary>
    /// Maps UserRegistrationDto to Users model for POST registration
    /// </summary>
    public static Users ToUserRegistrationDto(this UserRegistrationDto registrationDto,
                                              string hashedPassword)
    {
      return new Users
      {
        Auth0Id = string.Empty,
        Firstname = registrationDto.Firstname,
        Middlename = registrationDto.Middlename,
        Lastname = registrationDto.Lastname,
        IDNumber = registrationDto.IDNumber,
        PassportNumber = registrationDto.PassportNumber,
        DOB = registrationDto.DOB,
        EmailAddress = registrationDto.EmailAddress,
        EthnicGroup = registrationDto.EthnicGroup,
        Gender = registrationDto.Gender,
        ContactNumber = registrationDto.ContactNumber,
        Username = registrationDto.Username,
        Password = hashedPassword,
        AccountStatus = "Pending Verification",
        CreatedDateTime = registrationDto.CreatedDateTime,
      };
    }

    /// <summary>
    /// Maps UpdateUsersDto to Users model for PUT updates
    /// </summary>
    public static Users ToUpdateUsersDto(this UpdateUsersDto updateUserDto)
    {
      return new Users
      {
        UserID = updateUserDto.UserID,
        Firstname = updateUserDto.Firstname,
        Middlename = updateUserDto.Middlename,
        Lastname = updateUserDto.Lastname,
        IDNumber = updateUserDto.IDNumber,
        PassportNumber = updateUserDto.PassportNumber,
        DOB = updateUserDto.DOB,
        EmailAddress = updateUserDto.EmailAddress,
        EthnicGroup = updateUserDto.EthnicGroup,
        Gender = updateUserDto.Gender,
        ContactNumber = updateUserDto.ContactNumber,
        Username = updateUserDto.Username,
        Password = updateUserDto.Password,
        AccountStatus = updateUserDto.AccountStatus,
      };
    }
    
    //Patch Requests
    public static Users ToUserAccountStatusUpdateDto(this UserAccountStatusUpdateDto updateStatusDto)
    {
      return new Users
      {
        UserID = updateStatusDto.UserID,
        AccountStatus = updateStatusDto.AccountStatus,
      };
    }
    
  }
}