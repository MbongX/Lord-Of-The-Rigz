using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;


namespace api.Controllers
{
    using api.Data;
    using api.Dto.Users;
    using api.Mappers;
    using Microsoft.AspNetCore.Mvc;
    using Microsoft.EntityFrameworkCore;

    [Route("api/users")]
    [ApiController]

    public class UsersController : ControllerBase
    {
        //creation of the private readonly variable to hold the reference to the database context
        private readonly ApplicationDBContext _context; //similar to how it is done in python with self
        public UsersController(ApplicationDBContext context)
        {
            _context = context;
        }
        //Dummy http get endpoint to fetch the list of users from the database - Listing all users
        [HttpGet("all")]
        public IActionResult GetAllUsers()
        {
            var Userlist = _context.Users.ToList()
            .Select(s => s.ToUserDto()); //Mapping the Users model to UsersDto using the extension method

            return Ok(Userlist);//no need to tag it here as IEnumerable as it is inferred automatically
        }
        /* No need as endpoint works fine
        [HttpGet]
        public IActionResult Get() => Ok("Hello from TestController!");
        */

        //Getting details of a specific user by their userID
        [HttpGet("uid={user_id}")]
        public IActionResult GetUserByID([FromRoute] int user_id)
        {
            //handle edge case where uid == null or invalid
            var User = _context.Users.Find(user_id);

            //What to do if the user is not found ?
            if (User == null)
            {
                //return NotFound($"User with ID {uid} not found."); -> prints a details response body 
                return NotFound(); // generic 404 response with no body
            }
            else
            {
                //return Ok($"UserID: {uid}\nAccount Status : {user.AccountStatus}");  // So basically I can return any custom string message as response body || Will this be beneficial to the project in the long run ??
                // how can i return it a JSON with the selective information only ??
                return Ok(User.ToUserDto()); //an idea i can use some form similar to polymorphism to make multiple functions that cater for Lists and Details
            }
        }

        [HttpGet("eid={email_id}")] 
        public IActionResult GetUserByEmail([FromRoute] string email_id)
        {
            var User = _context.Users.Find(email_id);

            if (User == null)
            {
                return NotFound();
            }
            else
            {
                return Ok($"Email Address: {email_id}\nAccount Status : {User.AccountStatus}");
            }

            //Error 500: is caused when i try to enter the email address with special characters like @
            //I need to find a way to encode the email address properly in the URL to avoid this error
            //And most likely get to a point where I can fetch user details by email address

            //Sample request URL : http://localhost:5059/api/users/email/test%40email.com \-> And i intended to 
        }

        //Get Endpoints
        [HttpPost("register")]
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
            bool usernameExists = await _context.Users.AnyAsync(u => u.Username == UserDto.Username);
            //check if ID number exists
            bool idNumberExists = await _context.Users.AnyAsync(u => u.IDPassportNumber == UserDto.IDPassportNumber);
            //check if email address exists
            bool emailExists = await _context.Users.AnyAsync(u => u.EmailAddress == UserDto.EmailAddress);
            
            if (usernameExists)
            {
                return Conflict(new { message = "Username already exists. Please choose a different username." });
            }
            if (idNumberExists)
            {
                return Conflict(new { message = "ID/Passport Number already exists. Please check your details." });
            }
            if (emailExists)
            {
                return Conflict(new { message = "Email Address already exists. Please use a different email." });
            }

            //else proceed to register the user
            var RegistrationModel = UserDto.ToUserRegistrationDto();
            await _context.Users.AddAsync(RegistrationModel);
            await  _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUserByID), new { user_id = RegistrationModel.UserID},RegistrationModel.ToUserDto());
        }




    }
}