using Api.Data;
using Api.Dto.Permissions.Post;
using Api.Mappers;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers
{
  using Microsoft.AspNetCore.Mvc;

  [Route("api/permissions")]
  [ApiController]
  public class PermissionsController:ControllerBase
  {
    private readonly ApplicationDBContext _context;

    public PermissionsController(ApplicationDBContext context)
    {
      _context = context;
    }

    //Gets
    [HttpGet("all")]
    public async Task<IActionResult> GetAllPermissions()
    {
      var permissionsList = await _context.Permissions.ToListAsync();

      return Ok(permissionsList);
    }

    [HttpGet("permId=${id}")]
    public async Task<IActionResult> GetPermissionById([FromRoute] int id)
    {
      var permissions = await _context.Permissions
        .Where(p => p.PermissionID == id)
        .ToListAsync();

      if (permissions == null)
      {
        return NotFound();
      }
      else
      {
        return Ok(permissions);
      }
    }

    //Post Endpoints
    [HttpPost("add-permission")]
    public async Task<IActionResult> AddNewPermission([FromBody] AssignPermissionDto assignDto)
    {
      //check for nulls
      if (assignDto.PermissionName == null)
      {
        return BadRequest("Permission name is required and cannot be empty/null");
      }
      else if (assignDto.PermissionName != null &&
               (assignDto.PermissionName.Length < 5 || assignDto.PermissionName.Length > 55))
      {
        return BadRequest("Permission name must be greater than 5 characters and no greater than 55 characters");
      }

      bool permissionExists = await _context.Permissions
        .AnyAsync(p => p.PermissionName == assignDto.PermissionName);

      if (permissionExists)
      {
        return BadRequest("Error: Name already exists");
      }

      if (assignDto.Description == null)
      {
        return BadRequest("Description is required and cannot be empty/null");
      }
      else if ((assignDto.Description != null) &&
               (assignDto.Description.Length < 5 || assignDto.Description.Length > 255))
      {
        return BadRequest("Description should be between 5 and 255 characters");
      }

      bool descriptionExists = await _context.Permissions
        .AnyAsync(p => p.Description == assignDto.Description);

      if (descriptionExists)
      {
        return BadRequest("Error: Description already exists");
      }

      var assignModel = assignDto.ToAssignPermissonDto();
      assignModel.CreatedDateTime = DateTime.Now;
      assignModel.UpdatedDateTime = DateTime.Now;
      await _context.Permissions.AddAsync(assignModel);
      await _context.SaveChangesAsync();

      return CreatedAtAction(nameof(GetPermissionById),
        new {id = assignModel.PermissionID}, assignModel.ToPermissionsDto());
    }
  }
}