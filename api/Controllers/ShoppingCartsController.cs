namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
    using Api.Data;
    using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;
  
  [Route("api/shoppingcarts")]
  [ApiController]
  public class ShoppingCartsController : ControllerBase
  {

    //private readonly var to hold reference dbcontext
    private readonly ApplicationDBContext _context;
    //ctor
    public ShoppingCartsController(ApplicationDBContext context)
    {
            _context = context;
    }

    //Endpoints
    [HttpGet("all")]
    public async Task<IActionResult> GetAllShoppingCarts()
    {
      var cartList = await _context.ShoppingCarts.ToListAsync();
      var cartDto = cartList.Select(s => s); //Mapping can be done here later when DTOs are created
      return Ok(cartList);
    }
  }
}