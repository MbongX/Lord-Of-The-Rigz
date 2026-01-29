using Api.Data;
using Api.Dto.Roles.Post;
using Api.Dto.Roles.Put;
using Api.Mappers;
using Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Linq;

namespace Api.Controllers
{
  [Route("api/roles")]
  [ApiController]
  //[Authorize]
  public class RolesController:ControllerBase
  {
    private readonly ApplicationDBContext _context;

    public RolesController(ApplicationDBContext context)
    {
      _context = context;
    }

    [HttpGet("all")]
    public async Task<IActionResult> GetAllRoles()
    {
      try
      {
        var rolesList = await _context.Roles
          .Include(r => r.RolePermissions)
          .ThenInclude(rp => rp.Permissions)
          .ToListAsync();

        if (!rolesList.Any())
        {
          return NotFound("No roles found");
        }

        var rolesDto = rolesList.Select(r => r.ToRolesDto()).ToList();

        return Ok(rolesDto);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving roles: {ex.Message}" });
      }
    }

    [HttpGet("rid={rid}")]
    public async Task<IActionResult> GetRoleById([FromRoute] int rid)
    {
      try
      {
        var role = await _context.Roles
          .Include(r => r.RolePermissions)
          .ThenInclude(rp => rp.Permissions)
          .FirstOrDefaultAsync(r => r.RoleID == rid);

        if (role == null)
        {
          return NotFound($"Role with ID {rid} not found");
        }

        return Ok(role.ToRolesDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving role: {ex.Message}" });
      }
    }

    [HttpGet("pid={pid}")]
    public async Task<IActionResult> GetRoleByPermissionId([FromRoute] int pid)
    {
      try
      {
        var rolesPermission = await _context.Roles
          .Include(r => r.RolePermissions)
          .ThenInclude(rp => rp.Permissions)
          .Where(r => r.RolePermissions.Any(rp => rp.PermissionID == pid))
          .ToListAsync();

        if (!rolesPermission.Any())
        {
          return NotFound($"No roles found with permission ID {pid}");
        }

        var rolesDto = rolesPermission.Select(r => r.ToRolesDto()).ToList();

        return Ok(rolesDto);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving roles: {ex.Message}" });
      }
    }

    [HttpPost("create")]
    public async Task<IActionResult> CreateNewRole([FromBody] AssignRoleDto assignDto)
    {
       try
            {
                if (string.IsNullOrWhiteSpace(assignDto.RoleName))
                {
                    return BadRequest("Role name is required");
                }

                if (assignDto.RoleName.Length < 2 || assignDto.RoleName.Length > 60)
                {
                    return BadRequest("Role name must be between 2-60 characters");
                }

                if (string.IsNullOrWhiteSpace(assignDto.Description))
                {
                    return BadRequest("Description is required");
                }

                if (assignDto.Description.Length < 10 || assignDto.Description.Length > 255)
                {
                    return BadRequest("Description must be between 10-255 characters");
                }

                var roleExists = await _context.Roles
                    .AnyAsync(r => r.RoleName == assignDto.RoleName);

                if (roleExists)
                {
                    return BadRequest($"Role '{assignDto.RoleName}' already exists");
                }

                if (assignDto.PermissionIDs == null || assignDto.PermissionIDs.Length == 0)
                {
                    return BadRequest("At least one permission is required");
                }

                var permissionIds = assignDto.PermissionIDs.ToList();
                var existingPermissions = await _context.Permissions
                    .Where(p => permissionIds.Contains(p.PermissionID))
                    .ToListAsync();

                if (existingPermissions.Count != permissionIds.Count)
                {
                    var missingIds = permissionIds
                        .Where(id => !existingPermissions.Any(p => p.PermissionID == id))
                        .ToList();
                    return BadRequest($"Invalid permission IDs: {string.Join(", ", missingIds)}");
                }

                var newRole = assignDto.ToRolesModel();
                _context.Roles.Add(newRole);
                await _context.SaveChangesAsync();

                var rolePermissions = assignDto.PermissionIDs
                    .Select(permId => new RolePermissions
                    {
                        RoleID = newRole.RoleID,
                        PermissionID = permId,
                        Role = newRole,
                        Permissions = existingPermissions.FirstOrDefault(p => p.PermissionID == permId)!,
                        CreatedDateTime = DateTime.Now,
                        UpdatedDateTime = DateTime.Now
                    })
                    .ToList();

                _context.RolePermissions.AddRange(rolePermissions);
                await _context.SaveChangesAsync();

                var createdRole = await _context.Roles
                    .Include(r => r.RolePermissions)
                    .ThenInclude(rp => rp.Permissions)
                    .FirstAsync(r => r.RoleID == newRole.RoleID);

                return CreatedAtAction(nameof(GetRoleById),
                    new { rid = createdRole.RoleID },
                    createdRole.ToRolesDto());
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = $"Error creating role: {ex.Message}" });
            }
    }

    [HttpPut("update/id={id}")]
    public async Task<IActionResult> UpdateRoleByID([FromRoute] int id, [FromBody] UpdateRolesDto updateDto)
    {
      try
      {
        if (id <= 0)
        {
          return BadRequest("Invalid role ID");
        }

        if (string.IsNullOrWhiteSpace(updateDto.RoleName))
        {
          return BadRequest("Role name is required");
        }

        if (updateDto.RoleName.Length < 2 || updateDto.RoleName.Length > 60)
        {
          return BadRequest("Role name must be between 2-60 characters");
        }

        if (string.IsNullOrWhiteSpace(updateDto.Description))
        {
          return BadRequest("Description is required");
        }

        if (updateDto.Description.Length < 10 || updateDto.Description.Length > 255)
        {
          return BadRequest("Description must be between 10-255 characters");
        }

        var existingRole = await _context.Roles
            .Include(r => r.RolePermissions)
            .FirstOrDefaultAsync(r => r.RoleID == id);

        if (existingRole == null)
        {
          return NotFound($"Role with ID {id} not found");
        }

        if (updateDto.PermissionIDs == null || updateDto.PermissionIDs.Length == 0)
        {
          return BadRequest("At least one permission is required");
        }

        var permissionIds = updateDto.PermissionIDs.ToList();
        var existingPermissions = await _context.Permissions
          .Where(p => permissionIds.Contains(p.PermissionID))
          .ToListAsync();

        if (existingPermissions.Count != permissionIds.Count)
        {
          var missingIds = permissionIds
            .Where(id => !existingPermissions.Any(p => p.PermissionID == id))
            .ToList();

          return BadRequest($"Invalid permission IDs: {string.Join(", ", missingIds)}");
        }

        existingRole.RoleName = updateDto.RoleName;
        existingRole.Description = updateDto.Description;
        existingRole.UpdatedDateTime = DateTime.Now;

        _context.RolePermissions.RemoveRange(existingRole.RolePermissions);

        var newRolePermissions = updateDto.PermissionIDs
          .Select(permId => new RolePermissions
          {
            RoleID = existingRole.RoleID,
            PermissionID = permId,
            Role = existingRole,
            Permissions = existingPermissions.FirstOrDefault(p => p.PermissionID == permId)!,
            UpdatedDateTime = DateTime.Now,
            CreatedDateTime = DateTime.Now
          })
          .ToList();

        _context.RolePermissions.AddRange(newRolePermissions);
        await _context.SaveChangesAsync();

        var result = await _context.Roles
          .Include(r => r.RolePermissions)
          .ThenInclude(rp => rp.Permissions)
          .FirstAsync(r => r.RoleID == existingRole.RoleID);

        return Ok(new
        {
          message = "Role updated successfully",
          role = result.ToRolesDto()
        });

      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error updating role: {ex.Message}" });
      }
    }

    [HttpDelete("delete/id={id}")]
    public async Task<IActionResult> DeleteRoleById([FromRoute] int id)
    {
      try
      {
        if (id <= 0)
        {
          return BadRequest("Invalid role ID");
        }

        var role = await _context.Roles
            .Include(r => r.RolePermissions)
            .FirstOrDefaultAsync(r => r.RoleID == id);

        if (role == null)
        {
          return NotFound($"Role with ID {id} not found");
        }

        var userWithRole = await _context.UserRoles
          .AnyAsync(ur => ur.RoleID == id);

        if (userWithRole)
        {
          return BadRequest("Cannot delete a role assigned to users");
        }

        _context.Roles.Remove(role);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Role '{role.RoleName}' deleted successfully" });
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error deleting role: {ex.Message}" });
      }
    }

    [HttpPost("roleId={roleId}/add-permission/permId={permissionId}")]
    public async Task<IActionResult> AddPermissionToRole([FromRoute] int roleId, [FromRoute] int permissionId)
    {
      try
      {
        var role = await _context.Roles
          .Include(r => r.RolePermissions)
          .FirstOrDefaultAsync(r => r.RoleID == roleId);

        if (role == null)
        {
          return NotFound($"Role with ID {roleId} not found");
        }

        var permission = await _context.Permissions
          .FirstOrDefaultAsync(p => p.PermissionID == permissionId);

        if (permission == null)
        {
          return NotFound($"Permission with ID {permissionId} not found");
        }

        var alreadyAssigned = role.RolePermissions
          .Any(rp => rp.PermissionID == permissionId);

        if (alreadyAssigned)
        {
          return BadRequest("Permission already assigned to this role");
        }

        var rolePermission = new RolePermissions
        {
          RoleID = roleId,
          PermissionID = permissionId,
          Role = role,
          Permissions = permission,
          CreatedDateTime = DateTime.Now,
          UpdatedDateTime = DateTime.Now
        };

        _context.RolePermissions.Add(rolePermission);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Permission '{permission.PermissionName}' added to role" });

      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error adding permission: {ex.Message}" });
      }
    }

    [HttpDelete("roleId={roleId}/remove-permission/permId={permissionId}")]
    public async Task<IActionResult> RemovePermissionFromRole([FromRoute] int roleId, [FromRoute] int permissionId)
    {
      try
      {
        var rolePermission = await _context.RolePermissions
          .FirstOrDefaultAsync(rp => rp.RoleID == roleId && rp.PermissionID == permissionId);

        if (rolePermission == null)
        {
          return NotFound("Role-Permission mapping not found");
        }

        var rolePermissionCount = await _context.RolePermissions
          .CountAsync(rp => rp.RoleID == roleId);

        if (rolePermissionCount <= 1)
        {
          return BadRequest("Cannot remove the last permission from a role");
        }

        _context.RolePermissions.Remove(rolePermission);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Permission removed from role successfully" });

      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error removing permission: {ex.Message}" });
      }
    }
  }
}
