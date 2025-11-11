using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace api.Controllers
{
    [Route("api/users")]
    [ApiController]

    public class UsersController:ControllerBase
    {
        //creation of the private readonly variable to hold the reference to the database context
        private readonly ApplicationDBContext _context; //similar to how it is done in python with self
        public UsersController(ApplicationDBContext context)
        {
            _context = context;
        }
        //Dummy http get endpoint to fetch the list of users from the database
        [HttpGet]
        public IActionResult GetAllUsers()
        {
            var userlist = _context.Users.ToList();
            return Ok(userlist);
        }
        /* No need as endpoint works fine
        [HttpGet]
        public IActionResult Get() => Ok("Hello from TestController!");
        */
    }
}