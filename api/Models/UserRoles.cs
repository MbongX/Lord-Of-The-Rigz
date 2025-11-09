using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace api.Models
{
    public class UserRoles
    {
        public int UserRoleID { get; set; }
        public DateTime CreatedDateTime { get; set; } = DateTime.Now;
        public DateTime UpdatedDateTime { get; set; }

        //FK to Users
        public int UserID { get; set; } //FK -> Users.UserID (? -> mean nullable when present and non nullable when omitted)

        //Navigation Properties -> Relationship Mapping
        // Nullable UserID? indicates optional relationship
        // Allows easy access to parent Users
        public required Users User { get; set; } //since this field is a non nullable field ... i added requirement to indicate that nulls are not accepted

        //FK to Roles
        public int RoleID { get; set; } //FK -> Roles.RoleID
        public required Roles Role { get; set; }
        //Do i not need to include the list ?

        //  Relationships | 1:*

    }
}