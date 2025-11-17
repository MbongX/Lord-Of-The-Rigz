namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Microsoft.AspNetCore.Mvc;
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
      var userRolesList = _context.UserRoles.ToList();

      return Ok(userRolesList);
    }

    //Get details of a specific user role by its ID
    [HttpGet("rid={role_id}")]
    public IActionResult GetUserRoleByID([FromRoute] int role_id)
    {
      var userRole = _context.UserRoles.Find(role_id);

      if (userRole == null)
      {
        return NotFound();
      }
      else
      {
        return Ok(userRole);
      }
    }
  }
}