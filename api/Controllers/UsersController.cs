namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Runtime.CompilerServices;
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
    /* No need as endpoint works fine
    [HttpGet]
    public IActionResult Get() => Ok("Hello from TestController!");
    */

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
    /*public IActionResult RegisterUser([FromBody] UserRegistrationDto UserDto)
    {
      var RegistrationModel = UserDto.ToUserRegistrationDto();
      _context.Users.Add(RegistrationModel);
      _context.SaveChanges();

      return CreatedAtAction(nameof(GetUserByID), new { user_id = RegistrationModel.UserID},RegistrationModel.ToUserDto());
    }
    */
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