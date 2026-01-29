namespace Api.Controllers
{
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.UserRoles.Post;
  using Api.Mappers;
  using Api.Models;
  using Microsoft.AspNetCore.Authorization;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;

  [Route("api/userroles")]
  [ApiController]
  //[Authorize]
  public class UserRolesController : ControllerBase
  {
    private readonly ApplicationDBContext _context;

    public UserRolesController(ApplicationDBContext context)
    {
      _context = context;
    }

    [HttpGet("all")]
    public async Task<IActionResult> GetAllUserRoles()
    {
      try
      {
        var userRolesList = await _context.UserRoles
            .Include(ur => ur.User)
            .Include(ur => ur.Role)
            .ThenInclude(r => r.RolePermissions)
            .ThenInclude(rp => rp.Permissions)
            .ToListAsync();

        if (!userRolesList.Any())
        {
          return NotFound("No user roles found");
        }

        var userRolesDtos = userRolesList.Select(ur => ur.ToUserRolesDto()).ToList();
        return Ok(userRolesDtos);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving user roles: {ex.Message}" });
      }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUserRoleByID([FromRoute] int id)
    {
      try
      {
        var userRole = await _context.UserRoles
            .Include(ur => ur.User)
            .Include(ur => ur.Role)
            .ThenInclude(r => r.RolePermissions)
            .ThenInclude(rp => rp.Permissions)
            .FirstOrDefaultAsync(ur => ur.UserRoleID == id);

        if (userRole == null)
        {
          return NotFound($"User role with ID {id} not found");
        }

        return Ok(userRole.ToUserRolesDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving user role: {ex.Message}" });
      }
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserRolesByUserId([FromRoute] int userId)
    {
      try
      {
        var userExists = await _context.Users.AnyAsync(u => u.UserID == userId);
        if (!userExists)
        {
          return NotFound($"User with ID {userId} not found");
        }

        var userRoles = await _context.UserRoles
            .Include(ur => ur.User)
            .Include(ur => ur.Role)
            .ThenInclude(r => r.RolePermissions)
            .ThenInclude(rp => rp.Permissions)
            .Where(ur => ur.UserID == userId)
            .ToListAsync();

        if (!userRoles.Any())
        {
          return NotFound($"No roles assigned to user {userId}");
        }

        var userRolesDtos = userRoles.Select(ur => ur.ToUserRolesDto()).ToList();
        return Ok(userRolesDtos);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving user roles: {ex.Message}" });
      }
    }

    [HttpGet("role/{roleId}")]
    public async Task<IActionResult> GetUsersByRoleId([FromRoute] int roleId)
    {
      try
      {
        var roleExists = await _context.Roles.AnyAsync(r => r.RoleID == roleId);
        if (!roleExists)
        {
          return NotFound($"Role with ID {roleId} not found");
        }

        var userRoles = await _context.UserRoles
            .Include(ur => ur.User)
            .Include(ur => ur.Role)
            .ThenInclude(r => r.RolePermissions)
            .ThenInclude(rp => rp.Permissions)
            .Where(ur => ur.RoleID == roleId)
            .ToListAsync();

        if (!userRoles.Any())
        {
          return NotFound($"No users assigned to role {roleId}");
        }

        var userRolesDtos = userRoles.Select(ur => ur.ToUserRolesDto()).ToList();
        return Ok(userRolesDtos);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error retrieving users: {ex.Message}" });
      }
    }

    [HttpPost("assign")]
    public async Task<IActionResult> AssignRoleToUser([FromBody] AssignUserRolesDto assignDto)
    {
      try
      {
        if (assignDto.UserID <= 0 || assignDto.RoleID <= 0)
        {
          return BadRequest("Invalid UserID or RoleID");
        }

        // Fetch User from database
        var user = await _context.Users.FirstOrDefaultAsync(u => u.UserID == assignDto.UserID);
        if (user == null)
        {
          return BadRequest($"User with ID {assignDto.UserID} not found");
        }

        // Fetch Role from database
        var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleID == assignDto.RoleID);
        if (role == null)
        {
          return BadRequest($"Role with ID {assignDto.RoleID} not found");
        }

        var alreadyAssigned = await _context.UserRoles
          .AnyAsync(ur => ur.UserID == assignDto.UserID && ur.RoleID == assignDto.RoleID);

        if (alreadyAssigned)
        {
          return BadRequest("User already has this role");
        }

        // Now set User and Role required members
        var userRole = new UserRoles
        {
          UserID = assignDto.UserID,
          RoleID = assignDto.RoleID,
          User = user,
          Role = role,
          CreatedDateTime = DateTime.Now,
          UpdatedDateTime = DateTime.Now
        };

        _context.UserRoles.Add(userRole);
        await _context.SaveChangesAsync();

        var createdUserRole = await _context.UserRoles
          .Include(ur => ur.User)
          .Include(ur => ur.Role)
          .ThenInclude(r => r.RolePermissions)
          .ThenInclude(rp => rp.Permissions)
          .FirstAsync(ur => ur.UserRoleID == userRole.UserRoleID);

        return CreatedAtAction(nameof(GetUserRoleByID),
          new { id = createdUserRole.UserRoleID },
          createdUserRole.ToUserRolesDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error assigning role: {ex.Message}" });
      }
    }


    [HttpDelete("{id}")]
    public async Task<IActionResult> RemoveRoleFromUser([FromRoute] int id)
    {
      try
      {
        var userRole = await _context.UserRoles.FindAsync(id);

        if (userRole == null)
        {
          return NotFound($"User role with ID {id} not found");
        }

        _context.UserRoles.Remove(userRole);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Role removed from user successfully" });
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error removing role: {ex.Message}" });
      }
    }

    [HttpDelete("user/{userId}")]
    public async Task<IActionResult> RemoveAllRolesFromUser([FromRoute] int userId)
    {
      try
      {
        var userExists = await _context.Users.AnyAsync(u => u.UserID == userId);
        if (!userExists)
        {
          return NotFound($"User with ID {userId} not found");
        }

        var userRoles = await _context.UserRoles
            .Where(ur => ur.UserID == userId)
            .ToListAsync();

        if (!userRoles.Any())
        {
          return NotFound("User has no roles assigned");
        }

        _context.UserRoles.RemoveRange(userRoles);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"All roles removed from user {userId}" });
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { error = $"Error removing roles: {ex.Message}" });
      }
    }
  }
}