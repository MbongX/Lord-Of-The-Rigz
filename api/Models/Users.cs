using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace api.Models
{
    public class Users
    {
        public int UserID { get; set; }
        public string Firstname { get; set; } = string.Empty;
        public string Middlename { get; set; } = string.Empty;
        public string Lastname { get; set; } = string.Empty;
        public string IDPassportNumber { get; set; } = string.Empty;
        public DateOnly DOB { get; set; }
        /*
        * public DateOnly? OptionalDate { get; set; } // Nullable DateOnly
        */
        public string EmailAddress { get; set; } = string.Empty;
        public string EthnicGroup { get; set; } = string.Empty;
        public string Gender { get; set; } = string.Empty;
        public string ContactNumber { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        //need to introduce a workaround for char data types as they are not supported natively on Entity Framework as a primitive type
        //For this i will use Data Annotations -> use string with a length constraint
        [StringLength(60, MinimumLength = 58)] //i'll use this for more control over my data throughout the models ? or not 
        public string Password { get; set; } = string.Empty;
        public string AccountStatus { get; set; } = string.Empty;
        public DateTime CreatedDateTime { get; set; } = DateTime.Now;

        //Navigation Properties
    }
}