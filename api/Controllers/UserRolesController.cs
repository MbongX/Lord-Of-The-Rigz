using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using Microsoft.AspNetCore.Mvc;

namespace api.Controllers
{
    [Route("api/userroles")]
    [ApiController]
    public class UserRolesController:ControllerBase
    {
        private readonly ApplicationDBContext _context;
        public UserRolesController(ApplicationDBContext context)
        {
            _context = context;
        }

        //Retrieve all user roles currently defined in the system
        [HttpGet("all")]
        public IActionResult GetAllUserRoles()
        {
            var UserRolesList = _context.UserRoles.ToList();

            return Ok(UserRolesList);
        }

        //Get details of a specific user role by its ID
        [HttpGet("rid={role_id}")]
        public IActionResult GetUserRoleByID([FromRoute] int role_id)
        {
            var UserRole = _context.UserRoles.Find(role_id);

            if (UserRole == null)
            {
                return NotFound();
            }
            else
            {
                return Ok(UserRole);
            }
        }
    }
}