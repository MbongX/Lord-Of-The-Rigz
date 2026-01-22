using Api.Dto.Token;
using Api.Models;
using Api.Services.Interfaces;

namespace Api.Controllers
{
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.Users;
  using Api.Dto.Users.Put;
  using Api.Mappers;
  using Api.Services;
  using Api.Services.Wallet;
  using Microsoft.AspNetCore.Authorization;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;

  /// <summary>
  /// Users API Controller
  /// Handles user management operations including registration, retrieval, and profile updates
  ///
  /// IMPORTANT: This controller handles TRADITIONAL registration (username/password)
  /// For AUTH0 users, the Auth0ClaimsMiddleware automatically creates users when they authenticate
  ///
  /// HYBRID APPROACH:
  /// - Users can register traditionally with username/password
  /// - Users can login with Auth0 (which auto-creates user if email matches)
  /// - Same user can have both password and Auth0Id
  /// </summary>
  [Route("api/users")]
  [ApiController]
  public class UsersController : ControllerBase
  {
    /// <summary>
    /// Database context for accessing Users table
    /// </summary>
    private readonly ApplicationDBContext _context;

    /// <summary>
    /// Service for hashing and verifying passwords using BCrypt
    /// Only used for traditional (non-Auth0) users
    /// </summary>
    private readonly PasswordServices _passwordService;

    /// <summary>
    /// Logger for tracking operations and debugging
    /// </summary>
    private readonly ILogger<UsersController> _logger;

    private readonly ITokenService _tokenService;
    private readonly IConfiguration _cfg;
    private readonly IWalletService _walletService;

    /// <summary>
    /// Constructor with dependency injection
    /// </summary>
    public UsersController(
      ApplicationDBContext context,
      PasswordServices passwordService,
      ILogger<UsersController> logger,ITokenService tokenService, IConfiguration cfg , IWalletService walletService)
    {
      _context = context;
      _passwordService = passwordService;
      _logger = logger;
      _cfg = cfg;
      _tokenService = tokenService;
      _walletService = walletService;

    }

    /// <summary>
    /// GET /api/users/all
    /// Retrieves all users from the database
    ///
    /// Returns: List of all users with basic profile information
    /// Security Note: Consider implementing pagination and authentication
    /// </summary>
    /// <returns>IActionResult with list of users</returns>
    [HttpGet("all")]
    public async Task<IActionResult> GetAllUsers()
    {
      try
      {
        _logger.LogInformation("Fetching all users");

        var userList = await _context.Users
          .Include(u => u.UserRoles)
          .ThenInclude(ur => ur.Role)
          .ToListAsync();
        
        
        
        
        var userDtos = userList.Select(s => s.ToUserDto()).ToList();

        _logger.LogInformation($"Retrieved {userList.Count} users");
        return Ok(userDtos);
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in GetAllUsers: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred while retrieving users" });
      }
    }

    /// <summary>
    /// GET /api/users/uid={user_id}
    /// Retrieves a specific user by their UserID
    ///
    /// Route Parameter:
    /// - user_id: The unique identifier of the user
    ///
    /// Returns: User profile information (excluding password hash and Auth0Id)
    /// </summary>
    /// <param name="user_id">The unique user identifier</param>
    /// <returns>IActionResult with user details or NotFound</returns>
    [HttpGet("uid={user_id}")]
    public async Task<IActionResult> GetUserByID([FromRoute] int user_id)
    {
      try
      {
        // Validate input
        if (user_id <= 0)
        {
          _logger.LogWarning($"Invalid user ID provided: {user_id}");
          return BadRequest(new { error = "User ID must be greater than 0" });
        }

        _logger.LogInformation($"Fetching user with ID: {user_id}");

        var user = await _context.Users.FindAsync(user_id);

        if (user == null)
        {
          _logger.LogWarning($"User with ID {user_id} not found");
          return NotFound(new { error = $"User with ID {user_id} not found" });
        }

        _logger.LogInformation($"Successfully retrieved user {user_id}");
        return Ok(user.ToUserDto());
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in GetUserByID: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred while retrieving the user" });
      }
    }

    /// <summary>
    /// GET /api/users/eid={email_id}
    /// Retrieves a specific user by their email address
    ///
    /// Route Parameter:
    /// - email_id: The email address of the user (must be URL encoded)
    ///
    /// Returns: User profile information
    ///
    /// NOTE: Email must be URL encoded in request:
    /// Example: /api/users/eid=test%40email.com (@ encoded as %40)
    /// </summary>
    /// <param name="email_id">The email address of the user</param>
    /// <returns>IActionResult with user details or NotFound</returns>
    [HttpGet("eid={email_id}")]
    public async Task<IActionResult> GetUserByEmail([FromRoute] string email_id)
    {
      try
      {
        // Validate input
        if (string.IsNullOrWhiteSpace(email_id))
        {
          _logger.LogWarning("Empty email provided");
          return BadRequest(new { error = "Email address is required" });
        }

        _logger.LogInformation($"Fetching user with email: {email_id}");

        var user = await _context.Users.FirstOrDefaultAsync(u => u.EmailAddress == email_id);

        if (user == null)
        {
          _logger.LogWarning($"User with email {email_id} not found");
          return NotFound(new { error = $"User with email {email_id} not found" });
        }

        _logger.LogInformation($"Successfully retrieved user with email {email_id}");
        return Ok(user.ToUserDto());
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in GetUserByEmail: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred while retrieving the user" });
      }
    }

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> LoginUser([FromBody] UserLoginDto loginDto)
    {
      try
      {
        var user = await _context.Users
          .Include(u => u.UserRoles)
          .ThenInclude(ur => ur.Role)
          .FirstOrDefaultAsync(u => u.EmailAddress == loginDto.EmailAddress);


          
        if (user == null)
        {
          return Unauthorized(new { Message = "Invalid credentials" });
        }
        //else - verify password
        bool isValid = _passwordService.verifyPassword(loginDto.Password, user.Password);
        if (!isValid) 
        {
          _logger.LogWarning("Invalid email or password");
          return Unauthorized(new { Message = "Invalid email or password" }); 
        }
/*
        //for now simply return ok without JWT Token
        _logger.LogInformation($"User {user.Username} logged in successfully");
        return Ok(new { Message = "Login Successfully"});
        */

        //JWT Implemetation
        var result = _passwordService.verifyPassword(loginDto.Password, user.Password);
        if (!result)
        {
          return Unauthorized("Invalid credentials");
        }
        
        //get wallet ID
        var userWalletId = await _context.WalletAccounts
          .FirstOrDefaultAsync(w => w.UserID == user.UserID);


        
        //check if user has a wallet
        if (userWalletId == null)
        {
          _logger.LogWarning($"Wallet for User with ID {user.UserID} not found");
        }

        var wallet = userWalletId.WalletAccountID;
        
        var usersCart = await _context.ShoppingCarts
          //.Include(p => p.Product)
          .FirstOrDefaultAsync(s => s.WalletAccountID == wallet);

        if (usersCart == null)
        {
          _logger.LogWarning($"CartId for User with ID {user.UserID} not found");
        }

        var cartId = usersCart.WalletAccountID;
        
        //create token
        var accessToken = _tokenService.CreateAccessToken(user, wallet, cartId);
        var refreshToken = _tokenService.CreateRefreshToken();
        refreshToken.UserID = user.UserID;

        _context.RefreshTokens.Add(refreshToken);
        await _context.SaveChangesAsync();

        SetRefreshTokenCookie(refreshToken.Token, refreshToken.Expires);

        return Ok(new TokenResponseDto { AccessToken = accessToken, RefreshToken = refreshToken.Token, ExpiresAt = DateTime.Now.AddMinutes(int.Parse(_cfg["Jwt:AccessTokenMinutes"] ?? "15")) });
      }
      catch (Exception ex)
      {
        _logger.LogError($"An error occured during login operation: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred while attempting to login the user" });
      }
    }

    /// <summary>
    /// POST /api/users/register
    /// Registers a new user with traditional username/password authentication
    ///
    /// Request Body: UserRegistrationDto with user details and password
    ///
    /// Validations:
    /// - Username must be unique
    /// - Email must be unique
    /// - IDNumber must be unique
    /// - PassportNumber must be unique
    /// - Password is hashed with BCrypt before storage
    ///
    /// Hybrid Approach:
    /// If a user later authenticates via Auth0 with the same email:
    /// - Auth0ClaimsMiddleware will link the Auth0Id to this user
    /// - User can then login with either method
    ///
    /// Returns: Created user profile (201 Created)
    /// </summary>
    /// <param name="userDto">The registration details</param>
    /// <returns>IActionResult with created user or validation error</returns>
    /// 

    //Registration Endpoint Revised:
    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> RegisterUser([FromBody] UserRegistrationDto userDto)
    {
      try
      {
        if (!ModelState.IsValid)
        {
          _logger.LogWarning("Invalid registration request");
          return BadRequest(ModelState);
        }

        _logger.LogInformation($"Processing registration for username: {userDto.Username}");

        // Duplicate checks
        if (await _context.Users.AnyAsync(u => u.Username == userDto.Username))
          return Conflict(new { message = "Username already exists. Please choose a different username." });

        if (await _context.Users.AnyAsync(u => u.IDNumber == userDto.IDNumber))
          return Conflict(new { message = "ID Number already exists. Please check your details." });

        if (await _context.Users.AnyAsync(u => u.PassportNumber == userDto.PassportNumber))
          return Conflict(new { message = "Passport Number already exists. Please use a different passport number." });

        if (await _context.Users.AnyAsync(u => u.EmailAddress == userDto.EmailAddress))
          return Conflict(new { message = "Email Address already exists. Please use a different email or login if you have an account." });

        // Hash password and create user entity
        var hashedPassword = _passwordService.HashPassword(userDto.Password);
        var registrationModel = userDto.ToUserRegistrationDto(hashedPassword); // your mapper that returns Users entity

        await _context.Users.AddAsync(registrationModel);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Successfully registered new user: {registrationModel.UserID}");

        // Begin transaction for role assignment + wallet creation
        using var tx = await _context.Database.BeginTransactionAsync();
        try
        {
          // Ensure "User" role exists
          var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == "User");
          if (role == null)
          {
            role = new Roles
            {
              RoleName = "User",
              Description = "Default user role",
              CreatedDateTime = DateTime.UtcNow,
              UpdatedDateTime = DateTime.UtcNow
            };
            _context.Roles.Add(role);
            await _context.SaveChangesAsync();
          }

          // Create UserRoles entry
          var userRole = new UserRoles
          {
            UserID = registrationModel.UserID,
            RoleID = role.RoleID,
            User = registrationModel,
            Role = role,
            CreatedDateTime = DateTime.UtcNow,
            UpdatedDateTime = DateTime.UtcNow
          };
          _context.UserRoles.Add(userRole);
          await _context.SaveChangesAsync();

          // Create wallet for user (uses your IWalletService)
          var wallet = await _walletService.CreateWalletForUserAsync(registrationModel.UserID, "Default wallet for new user");
          if (wallet == null)
          {
            await tx.RollbackAsync();
            _logger.LogError("Failed to create wallet for new user during registration.");
            return StatusCode(500, new { error = "Failed to create wallet for new user." });
          }

          await tx.CommitAsync();

          // Reload user with roles for token creation
          var userWithRoles = await _context.Users
            .Include(u => u.UserRoles)
            .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.UserID == registrationModel.UserID);

          if (userWithRoles == null)
          {
            _logger.LogError("User not found after registration commit.");
            return StatusCode(500, new { error = "User not found after registration." });
          }
          
          //Create Cart for New User
          

          // Create tokens
          var accessToken = _tokenService.CreateAccessToken(userWithRoles, wallet?.WalletAccountID);
          var refreshToken = _tokenService.CreateRefreshToken();
          refreshToken.UserID = userWithRoles.UserID;

          // Persist refresh token
          _context.RefreshTokens.Add(refreshToken);
          await _context.SaveChangesAsync();

          // Set refresh token cookie 
          SetRefreshTokenCookie(refreshToken.Token, refreshToken.Expires);

          // Build response DTO
          var response = new Api.Dto.Token.AuthResponseDto
          {
            Token = accessToken,
            RefreshToken = refreshToken.Token,
            User = new Api.Dto.Users.UserSummaryDto
            {
              UserID = userWithRoles.UserID,
              Username = userWithRoles.Username,
              Firstname = userWithRoles.Firstname,
              Middlename = userWithRoles.Middlename,
              Lastname = userWithRoles.Lastname,
              EmailAddress = userWithRoles.EmailAddress
            },
            Wallet = wallet?.ToWalletAccountDto(),
            WalletAssigned = wallet != null
          };

          return Created("", response);
        }
        catch (Exception ex)
        {
          await tx.RollbackAsync();
          _logger.LogError($"Error during registration transaction: {ex.Message}");
          return StatusCode(500, new { error = "An error occurred while finalizing registration." });
        }
      }
      catch (DbUpdateException ex)
      {
        _logger.LogError($"Database error during registration: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred while registering the user" });
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in RegisterUser: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred during registration" });
      }
    }





    /*
    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> RegisterUser([FromBody] UserRegistrationDto userDto)
    {
      var user = await _context.Users
        .Include(u => u.UserRoles)
        .ThenInclude(ur => ur.Role)
        .FirstOrDefaultAsync(u => u.EmailAddress == userDto.EmailAddress);
      try
      {
        // Input validation
        if (!ModelState.IsValid)
        {
          _logger.LogWarning("Invalid registration request");
          return BadRequest(ModelState);
        }

        _logger.LogInformation($"Processing registration for username: {userDto.Username}");

        // ═══════════════════════════════════════════════════════════════
        // Check for duplicate values - all must be unique
        // ═══════════════════════════════════════════════════════════════

        bool usernameExists = await _context.Users
          .AnyAsync(u => u.Username == userDto.Username);
        if (usernameExists)
        {
          _logger.LogWarning($"Registration failed: Username '{userDto.Username}' already exists");
          return Conflict(new { message = "Username already exists. Please choose a different username." });
        }

        bool idNumberExists = await _context.Users
          .AnyAsync(u => u.IDNumber == userDto.IDNumber);
        if (idNumberExists)
        {
          _logger.LogWarning($"Registration failed: IDNumber '{userDto.IDNumber}' already exists");
          return Conflict(new { message = "ID Number already exists. Please check your details." });
        }

        bool passportNumberExists = await _context.Users
          .AnyAsync(u => u.PassportNumber == userDto.PassportNumber);
        if (passportNumberExists)
        {
          _logger.LogWarning($"Registration failed: PassportNumber '{userDto.PassportNumber}' already exists");
          return Conflict(new { message = "Passport Number already exists. Please use a different passport number." });
        }

        bool emailExists = await _context.Users
          .AnyAsync(u => u.EmailAddress == userDto.EmailAddress);
        if (emailExists)
        {
          _logger.LogWarning($"Registration failed: Email '{userDto.EmailAddress}' already exists");
          // For hybrid approach: User might exist and be linked to Auth0
          // Consider suggesting login instead
          return Conflict(new { message = "Email Address already exists. Please use a different email or login if you have an account." });
        }

        // ═══════════════════════════════════════════════════════════════
        // Hash password and create new user
        // ═══════════════════════════════════════════════════════════════

        var hashedPassword = _passwordService.HashPassword(userDto.Password);
        var registrationModel = userDto.ToUserRegistrationDto(hashedPassword);

        await _context.Users.AddAsync(registrationModel);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Successfully registered new user: {registrationModel.UserID}");

        // Assign default role "User"
        // inside AuthController (after creating and saving the Users entity)
        using var tx = await _context.Database.BeginTransactionAsync();
        try
        {
          // Ensure role exists (use Roles model from your project)
          var role = await _context.Roles.FirstOrDefaultAsync(r => r.RoleName == "User");
          if (role == null)
          {
            role = new Roles
            {
              RoleName = "User",
              Description = "Default user role",
              CreatedDateTime = DateTime.UtcNow,
              UpdatedDateTime = DateTime.UtcNow
            };
            _context.Roles.Add(role);
            await _context.SaveChangesAsync(); // role.RoleID will be populated after this
          }

          // Create UserRoles entry using FK values to avoid navigation/tracking issues
          var userRole = new UserRoles
          {
            UserID = user.UserID,   // user is the Users instance you saved earlier
            RoleID = role.RoleID,
            User = user,
            Role = role,
            CreatedDateTime = DateTime.UtcNow,
            UpdatedDateTime = DateTime.UtcNow
          };

          _context.UserRoles.Add(userRole);
          await _context.SaveChangesAsync();

          await tx.CommitAsync();

          // Reload user with roles (use the correct Users type and include navigation)
          var userWithRoles = await _context.Users
            .Include(u => u.UserRoles)
            .ThenInclude(ur => ur.Role)
            .FirstOrDefaultAsync(u => u.UserID == user.UserID);

          // Note: userWithRoles now contains the assigned role(s)

          // Create tokens
          var accessToken = _tokenService.CreateAccessToken(userWithRoles);
          var refreshToken = _tokenService.CreateRefreshToken();
          refreshToken.UserID = userWithRoles.UserID;

          _context.RefreshTokens.Add(refreshToken);
          await _context.SaveChangesAsync();

          //Create Wallet for users
          //var wallet = await _walletService.CreateWalletForUserAsync(registrationModel.UserID, "Default wallet for new user");

          // Set refresh token cookie
          SetRefreshTokenCookie(refreshToken.Token, refreshToken.Expires);

          return Created("", new TokenResponseDto { AccessToken = accessToken, ExpiresAt = DateTime.UtcNow.AddMinutes(int.Parse(_cfg["Jwt:AccessTokenMinutes"] ?? "15")) });
        }
        catch
        {
          await tx.RollbackAsync();
          throw;
        }


        return CreatedAtAction(
          nameof(GetUserByID),
          new { user_id = registrationModel.UserID },
          registrationModel.ToUserDto()
        );
      }
      catch (DbUpdateException ex)
      {
        _logger.LogError($"Database error during registration: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred while registering the user" });
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in RegisterUser: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred during registration" });
      }
    }
    */

    /// <summary>
    /// PUT /api/users/userId={uid}
    /// Updates an existing user's profile information
    ///
    /// Route Parameter:
    /// - uid: The user ID to update (must match UserID in request body)
    ///
    /// Immutable Fields (cannot be changed):
    /// - UserID: Primary key, never changes
    /// - IDNumber: National ID is immutable
    /// - DOB: Date of birth is immutable
    /// - EthnicGroup: Immutable for record integrity
    /// - Gender: Immutable for record integrity
    /// - Auth0Id: Managed only by Auth0Service/middleware
    ///
    /// Mutable Fields (can be updated):
    /// - FirstName, LastName, MiddleName
    /// - PassportNumber
    /// - Email
    /// - ContactNumber
    /// - Username (should be unique)
    /// - Password (will be hashed if provided)
    /// - AccountStatus
    ///
    /// Security Validations:
    /// - Route ID must match request body UserID
    /// - Immutable fields must match current database values
    /// - For Auth0 users: password is managed by Auth0, not updated here
    ///
    /// Returns: Updated user profile (200 OK)
    /// </summary>
    /// <param name="uid">The user ID from the route</param>
    /// <param name="updateDto">The updated user information</param>
    /// <returns>IActionResult with updated user or validation error</returns>
    [HttpPut("userId={uid}")]
    public async Task<IActionResult> UpdateUser([FromRoute] int uid, [FromBody] UpdateUsersDto updateDto)
    {
      try
      {
        // Validate input
        if (uid <= 0)
        {
          _logger.LogWarning($"Invalid user ID: {uid}");
          return BadRequest(new { error = "User ID must be greater than 0" });
        }

        if (!ModelState.IsValid)
        {
          _logger.LogWarning($"Invalid update request for user {uid}");
          return BadRequest(ModelState);
        }

        _logger.LogInformation($"Processing update for user: {uid}");

        // ═══════════════════════════════════════════════════════════════
        // Verify route ID matches request body ID (security check)
        // ═══════════════════════════════════════════════════════════════

        if (uid != updateDto.UserID)
        {
          _logger.LogWarning($"User ID mismatch: route={uid}, body={updateDto.UserID}");
          return BadRequest(new { error = "User ID in URL does not match request body" });
        }

        // ═══════════════════════════════════════════════════════════════
        // Find user in database
        // ═══════════════════════════════════════════════════════════════

        var userUpdate = await _context.Users.FirstOrDefaultAsync(u => u.UserID == uid);
        if (userUpdate == null)
        {
          _logger.LogWarning($"User not found: {uid}");
          return NotFound(new { error = $"User with ID {uid} not found" });
        }

        // ═══════════════════════════════════════════════════════════════
        // Validate immutable fields - these cannot be changed
        // ═══════════════════════════════════════════════════════════════

        // ID Number is immutable
        if (userUpdate.IDNumber != updateDto.IDNumber)
        {
          _logger.LogWarning($"Attempt to change immutable field IDNumber for user {uid}");
          return BadRequest(new { error = "ID Number cannot be changed after registration" });
        }

        // Date of Birth is immutable
        if (userUpdate.DOB != updateDto.DOB)
        {
          _logger.LogWarning($"Attempt to change immutable field DOB for user {uid}");
          return BadRequest(new { error = "Date of Birth cannot be changed after registration" });
        }

        // Ethnic Group is immutable
        if (userUpdate.EthnicGroup != updateDto.EthnicGroup)
        {
          _logger.LogWarning($"Attempt to change immutable field EthnicGroup for user {uid}");
          return BadRequest(new { error = "Ethnic Group cannot be changed after registration" });
        }

        // Gender is immutable
        if (userUpdate.Gender != updateDto.Gender)
        {
          _logger.LogWarning($"Attempt to change immutable field Gender for user {uid}");
          return BadRequest(new { error = "Gender cannot be changed after registration" });
        }

        // ═══════════════════════════════════════════════════════════════
        // Check for duplicate values in unique fields
        // ═══════════════════════════════════════════════════════════════

        // Username must be unique (unless it's the same user)
        bool usernameTaken = await _context.Users
          .AnyAsync(u => u.Username == updateDto.Username && u.UserID != uid);
        if (usernameTaken)
        {
          _logger.LogWarning($"Username '{updateDto.Username}' already taken by another user");
          return Conflict(new { error = "Username is already taken by another user" });
        }

        // Email must be unique (unless it's the same user)
        bool emailTaken = await _context.Users
          .AnyAsync(u => u.EmailAddress == updateDto.EmailAddress && u.UserID != uid);
        if (emailTaken)
        {
          _logger.LogWarning($"Email '{updateDto.EmailAddress}' already taken by another user");
          return Conflict(new { error = "Email is already taken by another user" });
        }

        // ═══════════════════════════════════════════════════════════════
        // Update mutable fields only
        // ═══════════════════════════════════════════════════════════════

        userUpdate.Firstname = updateDto.Firstname;
        userUpdate.Middlename = updateDto.Middlename;
        userUpdate.Lastname = updateDto.Lastname;
        userUpdate.PassportNumber = updateDto.PassportNumber; // Can be updated
        userUpdate.EmailAddress = updateDto.EmailAddress;
        userUpdate.ContactNumber = updateDto.ContactNumber;
        userUpdate.Username = updateDto.Username;
        userUpdate.AccountStatus = updateDto.AccountStatus;

        // ═══════════════════════════════════════════════════════════════
        // Handle password update - hash if new password provided
        // ═══════════════════════════════════════════════════════════════

        // IMPORTANT for hybrid approach:
        // If user has Auth0 linked (Auth0Id is not empty):
        // Password changes might not be used if user authenticates via Auth0
        if (!string.IsNullOrWhiteSpace(updateDto.Password))
        {
          if (updateDto.Password != userUpdate.Password) // Check if password is actually different
          {
            // Hash the new password
            var hashedPassword = _passwordService.HashPassword(updateDto.Password);
            userUpdate.Password = hashedPassword;
            _logger.LogInformation($"Password updated for user {uid}");
          }
        }

        // Set update timestamp
        userUpdate.CreatedDateTime = DateTime.Now;

        // Save changes
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Successfully updated user {uid}");
        return Ok(userUpdate.ToUserDto());
      }
      catch (DbUpdateException ex)
      {
        _logger.LogError($"Database error during update: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred while updating the user" });
      }
      catch (Exception ex)
      {
        _logger.LogError($"Error in UpdateUser: {ex.Message}");
        return StatusCode(500, new { error = "An error occurred while updating the user" });
      }
    }

    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
      if (!Request.Cookies.TryGetValue("refreshToken", out var token)) return Unauthorized();

      var stored = await _context.RefreshTokens.Include(rt => rt.User).ThenInclude(u => u.UserRoles).ThenInclude(ur => ur.Role)
        .FirstOrDefaultAsync(rt => rt.Token == token);

      if (stored == null || stored.Revoked || stored.Expires <= DateTime.UtcNow)
      {
        return Unauthorized();
      }

      // Optionally rotate refresh token: revoke old, create new
      stored.Revoked = true;
      _context.RefreshTokens.Update(stored);

      var newRefresh = _tokenService.CreateRefreshToken();
      newRefresh.UserID = stored.UserID;
      _context.RefreshTokens.Add(newRefresh);
      await _context.SaveChangesAsync();

      SetRefreshTokenCookie(newRefresh.Token, newRefresh.Expires);

      var user = await _context.Users
        .Include(u => u.UserRoles)
        .ThenInclude(ur => ur.Role)
        .FirstAsync(u => u.UserID == stored.UserID);

      var newAccess = _tokenService.CreateAccessToken(user);

      return Ok(new TokenResponseDto { AccessToken = newAccess, RefreshToken = newRefresh.Token, ExpiresAt = DateTime.UtcNow.AddMinutes(int.Parse(_cfg["Jwt:AccessTokenMinutes"] ?? "15")) });
    }

    [HttpPost("revoke")]
    public async Task<IActionResult> Revoke()
    {
      if (!Request.Cookies.TryGetValue("refreshToken", out var token)) return BadRequest();

      var stored = await _context.RefreshTokens.FirstOrDefaultAsync(rt => rt.Token == token);
      if (stored == null) return NotFound();

      stored.Revoked = true;
      _context.RefreshTokens.Update(stored);
      await _context.SaveChangesAsync();

      // Remove cookie
      Response.Cookies.Delete("refreshToken");
      return Ok();
    }


    //private function

    private void SetRefreshTokenCookie(string token, DateTime expires)
    {
      var cookieOptions = new CookieOptions
      {
        HttpOnly = true,
        Expires = expires,
        Secure = false, // TODO : set true in production (requires HTTPS)
        SameSite = SameSiteMode.Unspecified // this allows cross-site if frontend is on different origin
      };
      Response.Cookies.Append("refreshToken", token, cookieOptions);
    }

  }
}


/*
namespace Api.Controllers
{
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.Users;
  using Api.Dto.Users.Put;
  using Api.Mappers;
  using Api.Services;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;

  [Route("api/users")]
  [ApiController]

  public class UsersController : ControllerBase
  {
    //creation of the private readonly variable to hold the reference to the database context
    private readonly ApplicationDBContext _context; //similar to how it is done in python with self
    //Injecting the passwordhashing service dependancy
    private readonly PasswordServices _passwordService;
    public UsersController(ApplicationDBContext context, PasswordServices passwordService)
    {
      _context = context;
      _passwordService = passwordService;
    }
      //Dummy http get endpoint to fetch the list of users from the database - Listing all users
    [HttpGet("all")]
    public async Task<IActionResult> GetAllUsers()
    {
      var userList = await _context.Users.ToListAsync();
      var userDto =  userList.Select(s => s.ToUserDto()); //Mapping the Users model to UsersDto using the extension method

      return Ok(userList);//no need to tag it here as IEnumerable as it is inferred automatically
    }
    // No need as endpoint works fine
    //[HttpGet]
    //public IActionResult Get() => Ok("Hello from TestController!");


    //Getting details of a specific user by their userID
    [HttpGet("uid={user_id}")]
    public async Task<IActionResult> GetUserByID([FromRoute] int user_id)
    {
      //handle edge case where uid == null or invalid
      var user = await _context.Users.FindAsync(user_id);

      //What to do if the user is not found ?
      if (user == null)
      {
        //return NotFound($"User with ID {uid} not found."); -> prints a details response body 
        return NotFound(); // generic 404 response with no body
      }
      else
      {
        //return Ok($"UserID: {uid}\nAccount Status : {user.AccountStatus}");  // So basically I can return any custom string message as response body || Will this be beneficial to the project in the long run ??
        // how can i return it a JSON with the selective information only ??
        return Ok(user.ToUserDto()); //an idea i can use some form similar to polymorphism to make multiple functions that cater for Lists and Details
      }
    }
    //ned to revise this endpoint
    [HttpGet("eid={email_id}")] 
    public async Task<IActionResult> GetUserByEmail([FromRoute] string email_id)
    {
      var user = await _context.Users.FindAsync(email_id);
      if (user == null)
      {
        return NotFound();
      }
      else
      {
        return Ok($"Email Address: {email_id}\nAccount Status : {user.AccountStatus}");
      }
      //Error 500: is caused when i try to enter the email address with special characters like @
      //I need to find a way to encode the email address properly in the URL to avoid this error
      //And most likely get to a point where I can fetch user details by email address

      //Sample request URL : http://localhost:5059/api/users/email/test%40email.com \-> And i intended to 
    }

    //Get Endpoints
    [HttpPost("register")]
    //[ActionName("Register New User")]

    public async Task<IActionResult> RegisterUser([FromBody] UserRegistrationDto UserDto)
    {
      //First check username if exists
      bool usernameExists = await _context.Users
        .AnyAsync(u => u.Username == UserDto.Username);
      //check if ID number exists
      bool idNumberExists = await _context.Users
        .AnyAsync(u => u.IDNumber == UserDto.IDNumber);
      //check if passport number exists
      bool passportNumberExists = await _context.Users
        .AnyAsync(u => u.PassportNumber == UserDto.PassportNumber);
      //check if email address exists
      bool emailExists = await _context.Users
        .AnyAsync(u => u.EmailAddress == UserDto.EmailAddress);

      if (usernameExists)
      {
        return Conflict(new { message = "Username already exists. Please choose a different username." });
      }
      if (idNumberExists)
      {
        return Conflict(new { message = "ID/Passport Number already exists. Please check your details." });
      }
      if (passportNumberExists)
      {
        return Conflict(new { message = "Passport Number already exists. Please login" });
      }
      if (emailExists)
      {
        return Conflict(new { message = "Email Address already exists. Please use a different email." });
      }
      //else proceed to register the user
      //first hash password before passing it into the controller
      var hashedPassword = _passwordService.HashPassword(UserDto.Password);
      var registrationModel = UserDto.ToUserRegistrationDto(hashedPassword);
      await _context.Users.AddAsync(registrationModel);
      await  _context.SaveChangesAsync();
      return CreatedAtAction(nameof(GetUserByID), 
      new { user_id = registrationModel.UserID},registrationModel.ToUserDto());
    }

    [HttpPut("userId={uid}")]
    //[Parameter("")]
    public async Task<IActionResult> UpdateUser([FromRoute] int uid, [FromBody] 
      UpdateUsersDto updateDto)
    {
      //check if the uid in url matches the one in body | I can omit the UserId from being populated :?
      if (uid != updateDto.UserID)
      {
        return BadRequest(); //return a generic Error Code 409 i think
      }
      //First find the user by their UserID
      var userUpdate = await _context.Users.FirstOrDefaultAsync(u => u.UserID == uid);
      //check if user uses ID or Passport
      //bool iDuser = (userUpdate.IDNumber != null || updateDto.IDNumber != 0);
      if (userUpdate == null)
      {
        return NotFound($"User : {uid}, not found!\nNo update were made.");
      }
      //Before updating user we need to valid the json body address security concerns with the incoming data that will be persisted into the db
      //What cannot be changed on any put request !!

      bool idNumberUnchanged = await _context.Users
        .AnyAsync(idn => idn.IDNumber == updateDto.IDNumber);

      bool pNumberUnchanged = await _context.Users
        .AnyAsync(pn => pn.Password == updateDto.PassportNumber);

      bool dobunchanged = await _context.Users
        .AnyAsync(dob => dob.DOB == updateDto.DOB);
      
      bool ethnicGroupUnchanged = await _context.Users
        .AnyAsync(eg => eg.EthnicGroup == updateDto.EthnicGroup);

      bool genderUnchanged = await _context.Users
        .AnyAsync(g => g.Gender == updateDto.Gender);

      bool uidUnchanged = await _context.Users
        .AnyAsync(uid => uid.UserID == updateDto.UserID);

      if (!idNumberUnchanged)
      {
        return BadRequest($"User's ID Number is invalid!");
      }
      //you can change passport Number, hmmm meaning we'll need to be strict around this as well -- I'll implement it for now
      else if (!pNumberUnchanged)
      {
        return BadRequest("User's PN is invalid!");
      }
      else if (!dobunchanged)
      {
        return BadRequest("User's DOB  is invalid!");
      }
      if (!genderUnchanged)
      {
        return BadRequest("User's Gender  is invalid!");
      }
      if (!uidUnchanged)
      {
        return BadRequest("User ID is invalid!");
      }
        //Initially the index / id should not be changed thus will need to look into using PATCH
      userUpdate.UserID = updateDto.UserID;
      userUpdate.Firstname = updateDto.Firstname;
      userUpdate.Middlename = updateDto.Middlename;
      userUpdate.Lastname = updateDto.Lastname;
      userUpdate.IDNumber = updateDto.IDNumber;
      userUpdate.PassportNumber = updateDto.PassportNumber;
      userUpdate.DOB = updateDto.DOB;
      userUpdate.EmailAddress = updateDto.EmailAddress;
      userUpdate.EthnicGroup = updateDto.EthnicGroup;
      userUpdate.Gender = updateDto.Gender;
      userUpdate.ContactNumber = updateDto.ContactNumber;
      userUpdate.Username = updateDto.Username;
      userUpdate.Password = updateDto.Password;

      await _context.SaveChangesAsync();

      return Ok(userUpdate.ToUserDto());
    }
  }
}
*/