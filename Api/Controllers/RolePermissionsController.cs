using Api.Data;
using Api.Dto.RolePermissions.Get;
using Api.Dto.RolePermissions.Post;
using Api.Dto.RolePermissions.Put;
using Api.Mappers;
using Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace Api.Controllers
{
  [Route("api/rolepermissions")]
  [ApiController]
  //[Authorize]
  public class RolePermissionsController : ControllerBase
  {
    private readonly ApplicationDBContext _context;

    public RolePermissionsController(ApplicationDBContext context)
    {
      _context = context;
    }

    // GET: api/rolepermissions/all
    [HttpGet("all")]
    public async Task<IActionResult> GetAllRolePermissions()
    {
      try
      {
        var rolePermissionsList = await _context.RolePermissions
          .Include(rp => rp.Role)
          .Include(rp => rp.Permissions)
          .ToListAsync();

        if (!rolePermissionsList.Any())
        {
          return NotFound(new { message = "No role-permission mappings found" });
        }

        var rolePermissionsDtos = rolePermissionsList.ToRolePermissionsDtoList();

        return Ok(rolePermissionsDtos);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving role-permissions: {ex.Message}" });
      }
    }

    // GET: api/rolepermissions/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetRolePermissionById([FromRoute] int id)
    {
      try
      {
        if (id <= 0)
        {
          return BadRequest(new { error = "Invalid role-permission ID" });
        }

        var rolePermission = await _context.RolePermissions
          .Include(rp => rp.Role)
          .Include(rp => rp.Permissions)
          .FirstOrDefaultAsync(rp => rp.RolePermissionID == id);

        if (rolePermission == null)
        {
          return NotFound(new { message = $"Role-permission mapping with ID {id} not found" });
        }

        var rolePermissionDto = rolePermission.ToRolePermissionsDto();

        return Ok(rolePermissionDto);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving role-permission: {ex.Message}" });
      }
    }

    // GET: api/rolepermissions/role/{roleId}
    [HttpGet("role/{roleId}")]
    public async Task<IActionResult> GetPermissionsByRoleId([FromRoute] int roleId)
    {
      try
      {
        if (roleId <= 0)
        {
          return BadRequest(new { error = "Invalid role ID" });
        }

        var roleExists = await _context.Roles.AnyAsync(r => r.RoleID == roleId);
        if (!roleExists)
        {
          return NotFound(new { message = $"Role with ID {roleId} not found" });
        }

        var rolePermissions = await _context.RolePermissions
          .Include(rp => rp.Role)
          .Include(rp => rp.Permissions)
          .Where(rp => rp.RoleID == roleId)
          .ToListAsync();

        if (!rolePermissions.Any())
        {
          return NotFound(new { message = $"No permissions assigned to role {roleId}" });
        }

        var rolePermissionsDtos = rolePermissions.ToRolePermissionsDtoList();

        return Ok(rolePermissionsDtos);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving permissions for role: {ex.Message}" });
      }
    }

    // GET: api/rolepermissions/permission/{permissionId}
    [HttpGet("permission/{permissionId}")]
    public async Task<IActionResult> GetRolesByPermissionId([FromRoute] int permissionId)
    {
      try
      {
        if (permissionId <= 0)
        {
          return BadRequest(new { error = "Invalid permission ID" });
        }

        var permissionExists = await _context.Permissions.AnyAsync(p => p.PermissionID == permissionId);
        if (!permissionExists)
        {
          return NotFound(new { message = $"Permission with ID {permissionId} not found" });
        }

        var rolePermissions = await _context.RolePermissions
          .Include(rp => rp.Role)
          .Include(rp => rp.Permissions)
          .Where(rp => rp.PermissionID == permissionId)
          .ToListAsync();

        if (!rolePermissions.Any())
        {
          return NotFound(new { message = $"No roles assigned to permission {permissionId}" });
        }

        var rolePermissionsDtos = rolePermissions.ToRolePermissionsDtoList();

        return Ok(rolePermissionsDtos);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving roles for permission: {ex.Message}" });
      }
    }

    // POST: api/rolepermissions/create
    [HttpPost("create")]
    public async Task<IActionResult> CreateRolePermission([FromBody] CreateRolePermissionsDto createDto)
    {
      try
      {
        if (createDto.RoleID <= 0 || createDto.PermissionID <= 0)
        {
          return BadRequest(new { error = "Invalid RoleID or PermissionID" });
        }

        var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleID == createDto.RoleID);
        if (role == null)
        {
          return BadRequest(new { error = $"Role with ID {createDto.RoleID} not found" });
        }

        var permission = await _context.Permissions.FirstOrDefaultAsync(p => p.PermissionID == createDto.PermissionID);
        if (permission == null)
        {
          return BadRequest(new { error = $"Permission with ID {createDto.PermissionID} not found" });
        }

        var alreadyExists = await _context.RolePermissions
          .AnyAsync(rp => rp.RoleID == createDto.RoleID && rp.PermissionID == createDto.PermissionID);

        if (alreadyExists)
        {
          return BadRequest(new { error = "This role-permission mapping already exists" });
        }

        // Map using the updated mapper that accepts role and permission
        var rolePermission = createDto.ToRolePermissionsModel(role, permission);

        _context.RolePermissions.Add(rolePermission);
        await _context.SaveChangesAsync();

        var createdRolePermission = await _context.RolePermissions
          .Include(rp => rp.Role)
          .Include(rp => rp.Permissions)
          .FirstAsync(rp => rp.RolePermissionID == rolePermission.RolePermissionID);

        var createdRolePermissionDto = createdRolePermission.ToRolePermissionsDto();

        return CreatedAtAction(nameof(GetRolePermissionById),
          new { id = createdRolePermission.RolePermissionID },
          createdRolePermissionDto);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error creating role-permission: {ex.Message}" });
      }
    }

    // PUT: api/rolepermissions/update/{id}
    [HttpPut("update/{id}")]
    public async Task<IActionResult> UpdateRolePermission([FromRoute] int id, [FromBody] UpdateRolePermissionsDto updateDto)
    {
      try
      {
        if (id <= 0)
        {
          return BadRequest(new { error = "Invalid role-permission ID" });
        }

        if (updateDto.RoleID <= 0 || updateDto.PermissionID <= 0)
        {
          return BadRequest(new { error = "Invalid RoleID or PermissionID" });
        }

        var rolePermission = await _context.RolePermissions
          .Include(rp => rp.Role)
          .Include(rp => rp.Permissions)
          .FirstOrDefaultAsync(rp => rp.RolePermissionID == id);

        if (rolePermission == null)
        {
          return NotFound(new { message = $"Role-permission mapping with ID {id} not found" });
        }

        var role = rolePermission.Role;
        var permission = rolePermission.Permissions;

        if (rolePermission.RoleID != updateDto.RoleID || rolePermission.PermissionID != updateDto.PermissionID)
        {
          role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleID == updateDto.RoleID);
          if (role == null)
          {
            return BadRequest(new { error = $"Role with ID {updateDto.RoleID} not found" });
          }

          permission = await _context.Permissions.FirstOrDefaultAsync(p => p.PermissionID == updateDto.PermissionID);
          if (permission == null)
          {
            return BadRequest(new { error = $"Permission with ID {updateDto.PermissionID} not found" });
          }

          var alreadyExists = await _context.RolePermissions
            .AnyAsync(rp => rp.RoleID == updateDto.RoleID && rp.PermissionID == updateDto.PermissionID
              && rp.RolePermissionID != id);

          if (alreadyExists)
          {
            return BadRequest(new { error = "A mapping with this Role-Permission combination already exists" });
          }
        }

        // Map using the updated mapper that accepts role and permission
        rolePermission = updateDto.ToRolePermissionsModel(rolePermission, role, permission);

        _context.RolePermissions.Update(rolePermission);
        await _context.SaveChangesAsync();

        var updatedRolePermission = await _context.RolePermissions
          .Include(rp => rp.Role)
          .Include(rp => rp.Permissions)
          .FirstAsync(rp => rp.RolePermissionID == id);

        var updatedRolePermissionDto = updatedRolePermission.ToRolePermissionsDto();

        return Ok(new
        {
          message = "Role-permission mapping updated successfully",
          data = updatedRolePermissionDto
        });
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error updating role-permission: {ex.Message}" });
      }
    }

    // DELETE: api/rolepermissions/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteRolePermission([FromRoute] int id)
    {
      try
      {
        if (id <= 0)
        {
          return BadRequest(new { error = "Invalid role-permission ID" });
        }

        var rolePermission = await _context.RolePermissions.FirstOrDefaultAsync(rp => rp.RolePermissionID == id);

        if (rolePermission == null)
        {
          return NotFound(new { message = $"Role-permission mapping with ID {id} not found" });
        }

        var rolePermissionCount = await _context.RolePermissions
          .CountAsync(rp => rp.RoleID == rolePermission.RoleID);

        if (rolePermissionCount <= 1)
        {
          return BadRequest(new { error = "Cannot remove the last permission from a role. A role must have at least one permission." });
        }

        _context.RolePermissions.Remove(rolePermission);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Role-permission mapping deleted successfully" });
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error deleting role-permission: {ex.Message}" });
      }
    }

    // DELETE: api/rolepermissions/role/{roleId}
    [HttpDelete("role/{roleId}")]
    public async Task<IActionResult> DeleteAllPermissionsFromRole([FromRoute] int roleId)
    {
      try
      {
        if (roleId <= 0)
        {
          return BadRequest(new { error = "Invalid role ID" });
        }

        var roleExists = await _context.Roles.AnyAsync(r => r.RoleID == roleId);
        if (!roleExists)
        {
          return NotFound(new { message = $"Role with ID {roleId} not found" });
        }

        var rolePermissions = await _context.RolePermissions
          .Where(rp => rp.RoleID == roleId)
          .ToListAsync();

        if (!rolePermissions.Any())
        {
          return NotFound(new { message = $"No permissions assigned to role {roleId}" });
        }

        _context.RolePermissions.RemoveRange(rolePermissions);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"All permissions removed from role {roleId}" });
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error removing permissions: {ex.Message}" });
      }
    }

    // DELETE: api/rolepermissions/permission/{permissionId}
    [HttpDelete("permission/{permissionId}")]
    public async Task<IActionResult> DeletePermissionFromAllRoles([FromRoute] int permissionId)
    {
      try
      {
        if (permissionId <= 0)
        {
          return BadRequest(new { error = "Invalid permission ID" });
        }

        var permissionExists = await _context.Permissions.AnyAsync(p => p.PermissionID == permissionId);
        if (!permissionExists)
        {
          return NotFound(new { message = $"Permission with ID {permissionId} not found" });
        }

        var rolePermissions = await _context.RolePermissions
          .Where(rp => rp.PermissionID == permissionId)
          .ToListAsync();

        if (!rolePermissions.Any())
        {
          return NotFound(new { message = $"Permission {permissionId} is not assigned to any role" });
        }

        _context.RolePermissions.RemoveRange(rolePermissions);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Permission {permissionId} removed from all roles" });
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error removing permission: {ex.Message}" });
      }
    }
  }
}
