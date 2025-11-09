using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace api.Models
{
    public class Roles
    {
        public int RoleID { get; set; }
        public string RoleName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedDateTime { get; set; } = DateTime.Now;
        public DateTime UpdatedDateTime { get; set; } = DateTime.Now;

        // FK to Permissions (required)
        public int PermissionID { get; set; }

        // Navigation properties to Permission
        public required Permissions Permission { get; set; }

        //Navigation to UserRoles 1:*
        public List<UserRoles> UserRoles { get; set; } = new List<UserRoles>();
    }
}