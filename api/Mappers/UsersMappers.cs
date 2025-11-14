using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Dto.Users;
using api.Models;
using Microsoft.Identity.Client;

namespace api.Mappers
{
    public static class UsersMappers
    {
        public static UsersDto ToUserDto(this Users UsersModel)
        {
            return new UsersDto
            {
                UserID = UsersModel.UserID,
                Firstname = UsersModel.Firstname,
                Middlename = UsersModel.Middlename,
                Lastname = UsersModel.Lastname,
                IDPassportNumber = UsersModel.IDPassportNumber,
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
            public static Users ToUserRegistrationDto(this UserRegistrationDto RegistrationDto)
        {
            return new Users
            {
                Firstname = RegistrationDto.Firstname,
                Middlename = RegistrationDto.Middlename,
                Lastname = RegistrationDto.Lastname,
                IDPassportNumber = RegistrationDto.IDPassportNumber,
                DOB = RegistrationDto.DOB,
                EmailAddress = RegistrationDto.EmailAddress,
                EthnicGroup = RegistrationDto.EthnicGroup,
                Gender = RegistrationDto.Gender,
                ContactNumber = RegistrationDto.ContactNumber,
                Username = RegistrationDto.Username,
                Password = RegistrationDto.Password
            };
        }
    }
}
