namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.UserRoles;
  using Microsoft.AspNetCore.Mvc;
    using Microsoft.EntityFrameworkCore;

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
    public async Task<IActionResult> GetAllUserRoles()
    {
      var userRolesList = await _context.UserRoles.ToListAsync();
      var userRolesDto = userRolesList.Select(r => r);  //Mapping can be done here later when DTOs are created
      return Ok(userRolesList);
    }

    //Get details of a specific user role by its ID
    [HttpGet("rid={role_id}")]
    public async Task<IActionResult> GetUserRoleByID([FromRoute] int role_id)
    {
      var userRole = await _context.UserRoles.FindAsync(role_id);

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