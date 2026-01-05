namespace Api.Services.Auth
{
  using Api.Data;
  using Api.Models;
  using Api.Services.Interfaces;
  using Microsoft.EntityFrameworkCore;
  using System.Security.Claims;
  public class Auth0Service : IAuth0Service
  {
    private readonly ApplicationDBContext _context;
    private readonly ILogger<Auth0Service> _logger;

    public Auth0Service(ApplicationDBContext context, ILogger<Auth0Service> logger)
    {
      _context = context;
      _logger = logger;
    }

    /// <summary>
    /// Gets existing user from database or creates new user from Auth0 claims
    /// </summary>

    public async Task<Users> GetOrCreateUserFromAuth0Async(ClaimsPrincipal principal)
    {
      try
      {
        // Extract Auth0 User ID from claims (sub = subject)
        var auth0UserId = principal.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(auth0UserId))
        {
          throw new InvalidOperationException("Auth0 user ID (sub) not found in claims");
        }

        // try to find existing user by Auth0 ID
        var existingUser = await _context.Users
          .Include(u => u.UserRoles)
          .FirstOrDefaultAsync(u => u.Auth0Id == auth0UserId);

        if (existingUser != null)
        {
          _logger.LogInformation($"Exisiting user found: {existingUser.UserID}");
          return existingUser;
        }

        //Extract Claims from Auth0
        var email = principal.FindFirst(ClaimTypes.Email)?.Value ??
                    principal.FindFirst("email")?.Value;
        var username = principal.FindFirst(ClaimTypes.Name)?.Value ??
                       email?.Split('@')[0];
        var firstName = principal.FindFirst("given_name")?.Value ?? "";
        var middleName = principal.FindFirst("middle_name")?.Value ?? "";
        var lastName = principal.FindFirst("family_name")?.Value ?? "";

        _logger.LogInformation($"Auth0 claims extracted: email={email}, username={username}");

        //check if user exists by email
        if (!string.IsNullOrEmpty(email))
        {
          var existingUserByEmail = await _context.Users
            .Include(u => u.UserRoles)
            .FirstOrDefaultAsync(u => u.EmailAddress == email);

          if (existingUserByEmail != null)
          {
            //This means user registered traditionally, now using Autho
            // Link Auth0 ID to existing user record

            _logger.LogInformation(
              $"Linking Auth0 ID to existing user {existingUserByEmail.UserID} registered with email {email}"
            );

            existingUserByEmail.Auth0Id = auth0UserId;
            _context.Users.Update(existingUserByEmail);
            await _context.SaveChangesAsync();

            _logger.LogInformation($"Auth0 ID successfully linked to user {existingUserByEmail.UserID}");

            return existingUserByEmail;
          }
        }

        //create new user with model names (creating from Auth0 Claims)
        var newUser = new Users
        {
          Auth0Id = auth0UserId,
          Username = username ?? string.Empty,
          Firstname = firstName,
          Lastname = lastName,
          EmailAddress = email ?? string.Empty,
          Password = string.Empty,
          AccountStatus = "Verified",
          CreatedDateTime = DateTime.Now,
          UserRoles = new List<UserRoles>()
        };

        _context.Users.Add(newUser);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"New Auth0 user created with ID: {newUser.UserID}");

        return newUser;

      }
      catch (InvalidOperationException ex)
      {
        _logger.LogError($"Invalid operation in GetOrCreateUserFromAuth0Async: {{{{ex.Message}}}}");
        throw;
      }
      catch (DbUpdateException ex)
      {
        _logger.LogError($"Database error in GetOrCreateUserFromAuth0Async: {ex.Message}");
        throw;
      }
      catch (Exception ex)
      {
        _logger.LogError($"Unexpected error in GetOrCreateUserFromAuth0Async: {ex.Message}");
        throw;
      }
    }

    /// <summary>
    /// Gets all permissions assigned to a user through their roles
    /// Permissions come from YOUR DATABASE, not Auth0
    /// </summary>
    public async Task<List<string>> GetUserPermissionsAsync(int userId)
    {
      try
      {
        _logger.LogInformation($"Fetching permissions for user {userId}");

        var permissions = await _context.Users
          .Where(u => u.UserID == userId)
          .SelectMany(u => u.UserRoles)
          .Include(ur => ur.Role)
          .ThenInclude(r => r.RolePermissions)
          .ThenInclude(rp => rp.Permissions)
          .SelectMany(ur => ur.Role.RolePermissions)
          .Select(rp => rp.Permissions.PermissionName)
          .Distinct()
          .ToListAsync();

        _logger.LogInformation($"User {userId} has {permissions.Count} permissions");

        return permissions;

      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in GetUserPermissionsAsync: {ex.Message}");
        throw;
      }
    }

    /// <summary>
    /// Gets all roles assigned to a user
    /// Roles come from YOUR DATABASE, not Auth0
    /// </summary>
    public async Task<List<string>> GetUserRolesAsync(int userId)
    {
      try
      {
        _logger.LogInformation($"Fetching roles for user {userId}");

        var roles = await _context.Users
          .Where(u => u.UserID == userId)
          .SelectMany(u => u.UserRoles)
          .Include(ur => ur.Role)
          .Select(ur => ur.Role.RoleName)
          .ToListAsync();

        _logger.LogInformation($"User {userId} has {roles.Count} roles");

        return roles;
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in GetUserRolesAsync: {ex.Message}");
        throw;
      }
    }

    /// <summary>
    /// Assigns a role to a user
    /// </summary>
    public async Task AssignRoleToUserAsync(int userId, int roleId)
    {
      try
      {
        _logger.LogInformation($"Processing role assignment: User {userId}, Role {roleId}");

        var user = await _context.Users.FindAsync(userId);

        if (user == null)
        {
          _logger.LogWarning($"User {userId} not found for role assignment");
          throw new InvalidOperationException($"User with ID {userId} not found");
        }

        var role = await _context.Roles.FindAsync(roleId);
        if (role == null)
        {
          _logger.LogWarning($"Role {roleId} not found for assignment");
          throw new InvalidOperationException($"Role with ID {roleId} not found");
        }

        var existingAssignment = await _context.UserRoles
          .FirstOrDefaultAsync(ur => ur.UserID == userId && ur.RoleID == roleId);

        if (existingAssignment != null)
        {
          _logger.LogInformation($"User {userId} already has role {roleId} - no action taken");
          return;
        }

        var userRole = new UserRoles
        {
          UserID = userId,
          RoleID = roleId,
          User = user,
          Role = role,
          CreatedDateTime = DateTime.Now
        };

        _context.UserRoles.Add(userRole);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Role {roleId} assigned to user {userId}");
      }
      catch (InvalidOperationException ex)
      {
        _logger.LogError($"Invalid operation in AssignRoleToUserAsync: {ex.Message}");
        throw;
      }
      catch (DbUpdateException ex)
      {
        _logger.LogError($"Database error in AssignRoleToUserAsync: {ex.Message}");
        throw;
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in AssignRoleToUserAsync: {ex.Message}");
        throw;
      }
    }

    /// <summary>
    /// Removes a role from a user
    /// </summary>
    public async Task RemoveRoleFromUserAsync(int userId, int roleId)
    {
      try
      {
        _logger.LogInformation($"Processing role removal: User {userId}, Role {roleId}");

        var userRole = await _context.UserRoles
          .FirstOrDefaultAsync(ur => ur.UserID == userId && ur.RoleID == roleId);

        if (userRole == null)
        {
          _logger.LogWarning($"User {userId} does not have role {roleId}");
          throw new InvalidOperationException($"User {userId} does not have role {roleId}");
        }

        _context.UserRoles.Remove(userRole);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Role {roleId} removed from user {userId}");
      }
      catch (InvalidOperationException ex)
      {
        _logger.LogError($"Invalid operation in RemoveRoleFromUserAsync: {ex.Message}");
        throw;
      }
      catch (DbUpdateException ex)
      {
        _logger.LogError($"Database error in RemoveRoleFromUserAsync: {ex.Message}");
        throw;
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in RemoveRoleFromUserAsync: {ex.Message}");
        throw;
      }
    }
  }
}
