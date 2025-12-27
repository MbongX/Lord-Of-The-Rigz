using Api.Data;
using Api.Mappers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers
{
  [Route("api/roles")]
  [ApiController]
  public class RolesController:ControllerBase
  {
    private readonly ApplicationDBContext _context;

    public RolesController(ApplicationDBContext context)
    {
      _context = context;
    }

    //Endpoints
    // Gets
    [HttpGet("all")]
    public async Task<IActionResult> GetAllRoles()
    {
      var rolesList = await _context.Roles.ToListAsync();
      //var rolesDto = rolesList.Select(r => r.ToRolesDtoo());

      return Ok(rolesList);
    }

    //Get By RoleID
    [HttpGet("rid={rid}")]
    public async Task<IActionResult> GetRoleById([FromRoute] int rid)
    {
      var role = await _context.Roles.FindAsync(rid);

      if (role == null)
      {
        return NotFound();
      }
      else
      {
        return Ok(role.ToRolesDto());
      }
    }

    // Get by Permission ID (this might be messy)
    [HttpGet("pid={pid}")]
    public async Task<IActionResult> GetRoleByPermissionId([FromRoute] int pid)
    {
      var rolePermission = await _context.Roles
        .Where(r => r.PermissionID == pid)
        .ToListAsync();

      if (rolePermission == null)
      {
        return NotFound($"No role with Permission : {pid}");
      }
    }
  }
}