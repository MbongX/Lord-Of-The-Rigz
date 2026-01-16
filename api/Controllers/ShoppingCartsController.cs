using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Api.Data;
using Api.Dto.ShoppingCarts;
using Api.Dto.ShoppingCarts.Items.Post;
using Api.Dto.ShoppingCarts.Items.Put;
using Api.Mappers;
using Api.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using Api.Dto.ShoppingCarts.Put;

namespace Api.Controllers
{
    [Route("api/shoppingcarts")]
    [ApiController]
    [Authorize]
    public class ShoppingCartsController : ControllerBase
    {
        private readonly ApplicationDBContext _context;

        public ShoppingCartsController(ApplicationDBContext context)
        {
            _context = context;
        }

        // =========================================================
        // GET CART BY WALLET (Primary Read Endpoint)
        // =========================================================
        [HttpGet("wallet/{walletId}")]
        public async Task<IActionResult> GetCartByWallet(int walletId)
        {
            var cart = await _context.ShoppingCarts
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.WalletAccountID == walletId);

            if (cart == null)
                return NotFound(new { message = "No active shopping cart found." });

            return Ok(cart.ToDto());
        }

        // =========================================================
        // ADD ITEM TO CART (Implicit Cart Creation)
        // =========================================================
        [HttpPost("wallet/{walletId}/items")]
        public async Task<IActionResult> AddItemToCart(
            int walletId,
            [FromBody] AddCartItemDto dto)
        {
            // Validate product
            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.ProductID == dto.ProductID && p.IsActive);

            if (product == null)
                return NotFound(new { message = "Product not found or inactive." });

            if (dto.Quantity <= 0)
                return BadRequest(new { message = "Quantity must be greater than zero." });

            if (product.StockQuantity < dto.Quantity)
                return BadRequest(new { message = "Insufficient stock." });

            // Get or create cart
            var cart = await _context.ShoppingCarts
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.WalletAccountID == walletId);

            if (cart == null)
            {
                cart = new ShoppingCarts
                {
                    WalletAccountID = walletId,
                    CartStatus = "Active"
                };

                _context.ShoppingCarts.Add(cart);
                await _context.SaveChangesAsync();
            }

            // Check if item already exists
            var existingItem = cart.Items
                .FirstOrDefault(i => i.ProductID == dto.ProductID);

            if (existingItem != null)
            {
                existingItem.Quantity += dto.Quantity;
                existingItem.UpdatedDateTime = DateTime.UtcNow;
            }
            else
            {
                var newItem = dto.ToEntity(cart.ShoppingCartID, product.Price);
                cart.Items.Add(newItem);
            }

            cart.UpdatedDateTime = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(cart.ToDto());
        }

        // =========================================================
        // CHECKOUT CART
        // =========================================================

        [HttpPost("checkout")]
        [Authorize(Roles = "Admin, User")]
        public async Task<IActionResult> Checkout([FromBody] CheckoutRequestDto request)
        {
          // process the checkout via a service
          return Ok(();
        }

        // =========================================================
        // UPDATE ITEM QUANTITY
        // =========================================================
        [HttpPut("items/{itemId}")]
        public async Task<IActionResult> UpdateCartItem(
            int itemId,
            [FromBody] UpdateCartItemDto dto)
        {
            if (dto.Quantity <= 0)
                return BadRequest(new { message = "Quantity must be greater than zero." });

            var item = await _context.ShoppingCartItems
                .Include(i => i.ShoppingCarts)
                .FirstOrDefaultAsync(i => i.ShoppingCartItemID == itemId);

            if (item == null)
                return NotFound(new { message = "Cart item not found." });

            var product = await _context.Products
                .FirstOrDefaultAsync(p => p.ProductID == item.ProductID);

            if (product.StockQuantity < dto.Quantity)
                return BadRequest(new { message = "Insufficient stock." });

            item.ApplyUpdate(dto);
            item.ShoppingCarts.UpdatedDateTime = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(item.ShoppingCarts.ToDto());
        }
        
        // =========================================================
        // UPDATE CART STATUS
        // =========================================================
        
        [HttpPut("wallet/{walletId}/status")]
        public async Task<IActionResult> UpdateCartStatus(
            int walletId,
            [FromBody] UpdateCartStatusDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.CartStatus))
                return BadRequest(new { message = "CartStatus is required." });

            var allowedStatuses = new[] 
            { 
                "Active", 
                "Locked", 
                "CheckedOut", 
                "Abandoned", 
                "Cancelled" 
            };

            if (!allowedStatuses.Contains(dto.CartStatus))
                return BadRequest(new { message = "Invalid cart status." });

            var cart = await _context.ShoppingCarts
                .FirstOrDefaultAsync(c => c.WalletAccountID == walletId);

            if (cart == null)
                return NotFound(new { message = "Cart not found." });

            cart.CartStatus = dto.CartStatus;
            cart.UpdatedDateTime = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(cart.ToDto());
        }


        // =========================================================
        // REMOVE ITEM FROM CART
        // =========================================================
        [HttpDelete("items/{itemId}")]
        public async Task<IActionResult> RemoveItemFromCart(int itemId)
        {
            var item = await _context.ShoppingCartItems
                .Include(i => i.ShoppingCarts)
                .FirstOrDefaultAsync(i => i.ShoppingCartItemID == itemId);

            if (item == null)
                return NotFound(new { message = "Cart item not found." });

            _context.ShoppingCartItems.Remove(item);
            item.ShoppingCarts.UpdatedDateTime = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(item.ShoppingCarts.ToDto());
        }

        // =========================================================
        // CLEAR CART (OPTIONAL BUT USEFUL)
        // =========================================================
        [HttpDelete("wallet/{walletId}")]
        public async Task<IActionResult> ClearCart(int walletId)
        {
            var cart = await _context.ShoppingCarts
                .Include(c => c.Items)
                .FirstOrDefaultAsync(c => c.WalletAccountID == walletId);

            if (cart == null)
                return NotFound(new { message = "Cart not found." });

            _context.ShoppingCartItems.RemoveRange(cart.Items);
            cart.UpdatedDateTime = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Cart cleared successfully." });
        }
    }
}
