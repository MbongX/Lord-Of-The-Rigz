using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace api.Models
{
    public class UserRoles
    {
        public int UserRoleID { get; set; }
        public int UserID { get; set; } //FK -> Users.UserID
        public int RoleID { get; set; } //FK -> Roles.RoleID
        public DateTime CreatedDateTime { get; set; } = DateTime.Now;

        public DateTime UpdatedDateTime { get; set; }

    }
}