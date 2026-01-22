using Api.Dto.UserRoles;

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
        //Password = usersModel.Password,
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
  }
}


/*
 namespace Api.Mappers
{
  using Api.Dto.Users;
  using Api.Dto.Users.Put;
  using Api.Models;

  public static class UsersMappers
  {
    //Get Requests mapper
    public static UsersDto ToUserDto(this Users UsersModel)
    {
      return new UsersDto
      {
        UserID = UsersModel.UserID,
        Firstname = UsersModel.Firstname,
        Middlename = UsersModel.Middlename,
        Lastname = UsersModel.Lastname,
        IDNumber = UsersModel.IDNumber,
        PassportNumber = UsersModel.PassportNumber,
        DOB = UsersModel.DOB,
        EmailAddress = UsersModel.EmailAddress,
        //room for more properties, the above are for testing purposes
        EthnicGroup = UsersModel.EthnicGroup,
        Gender = UsersModel.Gender,
        ContactNumber = UsersModel.ContactNumber,
        Username = UsersModel.Username,
        Password = UsersModel.Password,
        AccountStatus = UsersModel.AccountStatus,
        CreatedDateTime = UsersModel.CreatedDateTime,
        //LastUpdatedDateTime = UsersModel.LastUpdatedDateTime
    //All props inserted besides roles... as we will be ommiting it out for security reasons
  };
    }
    //POST endpoint mapper for facilaitating user registration
    public static Users ToUserRegistrationDto(this UserRegistrationDto registrationDto, 
                                              string passwordService)
    {
      return new Users
      {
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
        Password = passwordService,
        CreatedDateTime = registrationDto.CreatedDateTime,
        //LastUpdatedDateTime= registrationDto.LastUpdatedDateTime
        //Password = registrationDto.Password
      };
    }
    //Put Endpoint Mapper for facilitating updates
    public static Users ToUpdateUsersDto(this UpdateUsersDto updateUserDto)
    {
      return new Users
      {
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
        Password = updateUserDto.Password, //try to use a get to retrieve the password and passit on everytime the PUT endpoint is ran
        AccountStatus = updateUserDto.AccountStatus,
        //LastUpdatedDateTime = updateUserDto.LastUpdatedDateTime
      };

      //PATCH Endpoint Mapper
    }
  }
}
*/