namespace Api.Mappers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Dto.Users;
  using Api.Models;
  using Api.Services;
  using Microsoft.Identity.Client;
    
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
        CreatedDateTime = UsersModel.CreatedDateTime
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
        //Password = registrationDto.Password
      };
    }
  }
}
