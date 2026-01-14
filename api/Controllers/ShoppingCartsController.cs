using Microsoft.AspNetCore.Authorization;

namespace Api.Controllers
{
  using System;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.ShoppingCarts.Delete;
  using Api.Dto.ShoppingCarts.Post;
  using Api.Dto.ShoppingCarts.Put;
  using Api.Mappers;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;

  [Route("api/shoppingcarts")]
  [ApiController]
  [Authorize]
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
    //Get
    [HttpGet("all")]
    public async Task<IActionResult> GetAllShoppingCarts()
    {
      var cartList = await _context.ShoppingCarts.ToListAsync();
      var cartDto = cartList.Select(s => s); //Mapping can be done here later when DTOs are created
      return Ok(cartList);
    }
    //by cartId
    [HttpGet("cartId={cartId}")]
    public async Task<IActionResult> GetShoppingCartByID([FromRoute] int cartId)
    {
      var cart = await _context.ShoppingCarts.FindAsync(cartId);

      if (cart == null)
      {
        return NotFound($"Shopping with id {cartId}, not found!");
      }
      else
      {
        return Ok(cart);
      }
    }
    //Obtain a specific prod within cart
    //...

    //by walletID
    [HttpGet("wid={walletId}")]
    public async Task<IActionResult> GetShoppingCartByWalletId([FromRoute] int walletId)
    {
      var cartByWalletId = await _context.ShoppingCarts
        .Where(w => w.WalletAccountID == walletId)
        .ToListAsync();

      if (cartByWalletId == null || cartByWalletId.ToList().Count == 0)
      {
        return NotFound($"No Shopping Cart with wallet ID {walletId}");
      }
      else
      {
        return Ok(cartByWalletId);
      }
    }

    //Post Endpoints
    [HttpPost("assign-shoppingcart")]
    public async Task<IActionResult> AssignShopping([FromBody] AssignShoppingCartDto assignDto)
    {
      //Validation Checks
      //1. product check
      //bool productExists = await _context.Products
      //  .AnySync(p => p.ProductID == assignDto.ProductID);
      //bool productAvailable = await _context.Products
      //  .Where(p => p.IsActive == true || p.IsActive == '1')
      //  .ToListAsync();
      //2. Wallet and Cart Id checks

      //===Pending Completion
      bool walletIdExists = await _context.ShoppingCarts
        .AnyAsync(w => w.WalletAccountID == assignDto.WalletAccountID);
      //Get Wallet Details if incoming wallet id
      var walletAccount = await _context.WalletAccounts.FindAsync(assignDto.WalletAccountID);

      var getUserIDFromWallet = walletAccount.UserID;

      //check if incoming wallet has the same user assigned ?
      var getIncomingWalletUser = await _context.Users
        .Where(u => u.UserID == walletAccount.UserID)
        .ToListAsync();

      //Check if user Exists
      bool userExists = await _context.Users
        .AnyAsync(u => u.UserID == getUserIDFromWallet);
      //Check if user has wallet

      if (walletIdExists)
      {
        return Conflict(new { message = "WalletAccount already has a shopping cart assigned!" });
      }
      //else if (productExists)
      //{
      //  return Conflict(new { message = "Product does not exist!" });
      //}
      //else if (productExists && !productAvailable)
      //{
      //  return Conflict(new { message = "Product unavailable at the moment!" });
      //}

      //Assign cart to wallet
      var assignModel = assignDto.ToAssignShoppingCartDto();
      await _context.ShoppingCarts.AddAsync(assignModel);
      await _context.SaveChangesAsync();

      return CreatedAtAction(nameof(GetShoppingCartByWalletId),
        new { walletId = assignModel.WalletAccountID }, assignModel.ToShoppingCartsDto());
    }

    [HttpPost("add-product={wid}")]
    public async Task<IActionResult> AddToShoppingCart([FromRoute] int wid, [FromBody] AddToShoppingCart addDto)
    {
      //Validation Checks
      //1. product check //Breakpoint
      bool productExists = await _context.Products
        .AnyAsync(p => p.ProductID == addDto.ProductID);
      bool productAvailable = await _context.Products
        .AnyAsync(pa => pa.IsActive == true);

      //.Where(p => p.IsActive == true)
      //.ToListAsync();

      //2. Wallet and Cart Id checks
      bool walletIdExists = await _context.ShoppingCarts
        .AnyAsync(w => w.WalletAccountID == addDto.WalletAccountID);
      //3. Validating product being added to cart
      bool incomingProdNameExists = await _context.Products
        .AnyAsync(ip => ip.ProductID == addDto.ProductID);
      bool incomingProdQuantityValid = await _context.Products
        .AnyAsync(iq => iq.StockQuantity >= addDto.Quantity);
      bool incomingProdUnitPrice = await _context.Products
        .AnyAsync(ipup => ipup.Price == addDto.UnitPrice);
      //bool incomingDiscountValid = await _context.Products
      //  .AnyAsync(idp => idp.DiscountPercentage == updateDto.)

      //[Note : Later wrap the above into a service as it is repeated on the other PUT endpoint]

      if (!walletIdExists)
      {//change to notfound()
        return Conflict(new { message = "WalletAccount has no shopping cart assigned!" });
      }
      else if (!productExists)
      {//change to notfound()
        return Conflict(new { message = "Product does not exist!" });
      }
      else if (productExists && !productAvailable)
      {//change to notfound()
        return Conflict(new { message = "Product unavailable at the moment!" });
      }
      else if (productExists && !incomingProdNameExists)
      {
        return Conflict(new { message = "Product does not match Id!" });
      }
      else if (productExists && incomingProdNameExists && !incomingProdQuantityValid)
      {
        return Conflict(new { message = "Product quantity exceeds available amount!" });
      }
      else if (productExists && incomingProdNameExists && incomingProdQuantityValid && !incomingProdUnitPrice)
      {
        return Conflict(new { message = "invalid Price for selected Product!" });
      }

      var addModel = addDto.ToAddToShoppingCartDto();
      await _context.ShoppingCarts.AddAsync(addModel);
      await _context.SaveChangesAsync();

      return CreatedAtAction(nameof(GetShoppingCartByWalletId),
        new { walletId = addModel.WalletAccountID }, addModel.ToShoppingCartsDto());
    }
    //Put Endpoints
    [HttpPut("update-cart/wid={walletId}")] //or can use ShoppingCartId
    public async Task<IActionResult> UpdateCartByWalletId([FromRoute] int walletId, [FromBody] UpdateShoppingCartDto updateDto)
    {
      //Validation Checks
      //1. product check //Breakpoint
      bool productExists = await _context.Products
        .AnyAsync(p => p.ProductID == updateDto.ProductID);
      bool productAvailable = await _context.Products
        .AnyAsync(pa => pa.IsActive == true);

      //.Where(p => p.IsActive == true)
      //.ToListAsync();

      //2. Wallet and Cart Id checks
      bool walletIdExists = await _context.ShoppingCarts
        .AnyAsync(w => w.WalletAccountID == updateDto.WalletAccountID);
      //3. Validating product being added to cart
      bool incomingProdNameExists = await _context.Products
        .AnyAsync(ip => ip.ProductID == updateDto.ProductID);
      bool incomingProdQuantityValid = await _context.Products
        .AnyAsync(iq => iq.StockQuantity >= updateDto.Quantity);
      bool incomingProdUnitPrice = await _context.Products
        .AnyAsync(ipup => ipup.Price == updateDto.UnitPrice);
      //bool incomingDiscountValid = await _context.Products
      //  .AnyAsync(idp => idp.DiscountPercentage == updateDto.)

      //[Note : Later wrap the above into a service as it is repeated on the other PUT endpoint]

      if (!walletIdExists)
      {//change to notfound()
        return Conflict(new { message = "WalletAccount has no shopping cart assigned!" });
      }
      else if (!productExists)
      {//change to notfound()
        return Conflict(new { message = "Product does not exist!" });
      }
      else if (productExists && !productAvailable)
      {//change to notfound()
        return Conflict(new { message = "Product unavailable at the moment!" });
      }
      else if (productExists && !incomingProdNameExists)
      {
        return Conflict(new { message = "Product does not match Id!" });
      }
      else if (productExists && incomingProdNameExists && !incomingProdQuantityValid)
      {
        return Conflict(new { message = "Product quantity exceeds available amount!" });
      }
      else if (productExists && incomingProdNameExists && incomingProdQuantityValid && !incomingProdUnitPrice)
      {
        return Conflict(new { message = "invalid Price for selected Product!" });
      }
      //perform update on cart
      var updateCart = await _context.ShoppingCarts.FirstOrDefaultAsync(up => up.WalletAccountID == walletId);

      //updateCart.ShoppingCartID = updateDto.ShoppingCartID;
      updateCart.WalletAccountID = updateDto.WalletAccountID;
      updateCart.ProductID = updateDto.ProductID;
      updateCart.Quantity = updateDto.Quantity;
      updateCart.UnitPrice = updateDto.UnitPrice;
      updateCart.CartStatus = updateDto.CartStatus;
      updateCart.AddedDateTime = updateDto.AddedDateTime;
      updateCart.UpdatedDateTime = DateTime.Now;

      await _context.SaveChangesAsync();

      return Ok(updateCart.ToShoppingCartsDto());

    }
    //Patch Endpoints -- Extra Feature if time is available

    //Delete Endpoints
    [HttpDelete("cart={$cid}/remove-product={pid}")]
    public async Task<IActionResult> RemoveProductFromCart([FromRoute] int cid, int pid, RemoveProductFromCartDto removeDto)
    {
      //bool cartIdExists = await _context.ShoppingCarts
      //  .AnyAsync(c => c.ShoppingCartID == pid);

      //validating if id from url == id from body
      //bool cartIdValid = (cid == removeDto.ProductID);
/*
 * Delete DTO contains the following props:
 * public int ShoppingCartID { get; set; }
 * public int WalletAccountID { get; set; }
 * public int ProductID { get; set; }
 */
      var shoppingCarts = await _context.ShoppingCarts
        .Include(wc => wc.WalletAccount)
          .ThenInclude(p => p.User)
        .Include(wc => wc.Product)
          .ThenInclude(c => c.Suppliers)
          .ThenInclude(sup => sup.Products)
        .FirstOrDefaultAsync(x => x.ShoppingCartID == cid && x.ProductID == removeDto.ProductID && x.WalletAccountID == removeDto.WalletAccountID);

      if (shoppingCarts == null)
      {
        return BadRequest(new { message = "Shopping cart not found!" });
      }

      bool cartIdExists = await _context.ShoppingCarts
        .AnyAsync(x => x.ShoppingCartID == pid);

      bool productExistsInCatalog = await _context.Products
        .AnyAsync(c => c.ProductID == removeDto.ProductID);

      if (!cartIdExists)
      {
        return BadRequest("Invalid Shopping Cart ID.");
      }
      if (!productExistsInCatalog)
      {
        return BadRequest("Invalid Product ID in request body.");
      }
      
      var productToRemove = await _context.ShoppingCarts.FirstOrDefaultAsync(pr => pr.ShoppingCartID == pid && pr.ProductID == removeDto.ProductID);

      if (productToRemove == null)
      {
        return NotFound(new { message = "Product not found in cart." });
      }

      //removing the product
      _context.ShoppingCarts.Remove(productToRemove);
      await _context.SaveChangesAsync();

      //return NoContent();
      return Ok(new { message = "Product removed successfully." });
    }

    [HttpDelete("remove-cart={cid}")]
    public async Task<IActionResult> DeleteCartByID([FromRoute] int cid)
    {
      var carToDelete = await _context.ShoppingCarts.FirstOrDefaultAsync(c => c.ShoppingCartID == cid);

      if (carToDelete == null)
      {
        return BadRequest(new { message = "Invalid Cart Identifier"});
      }

      _context.ShoppingCarts.Remove(carToDelete);
      await _context.SaveChangesAsync();

      return Ok("Cart removed successfully!");
    }

  }
}