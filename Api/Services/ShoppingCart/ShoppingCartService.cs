using Api.Data;
using Api.Dto.ShoppingCarts;
using Microsoft.EntityFrameworkCore;

namespace Api.Services.ShoppingCart
{
    using Api.Dto.ShoppingCarts.Items;
  using Api.Models;
  using Api.Services.Interfaces;

    /// <summary>
    /// Service for managing shopping cart operations
    /// </summary>
  public class ShoppingCartService : IShoppingCartService
  {
    private readonly ApplicationDbContext _context;
    private readonly ILogger<ShoppingCartService> _logger;

    public ShoppingCartService(ApplicationDbContext context, ILogger<ShoppingCartService> logger)
    {
      _context = context;
      _logger = logger;
    }

    /// <summary>
    /// Gets the active shopping cart for a user
    /// </summary>
    public async Task<ShoppingCartDto> GetActiveCartByUserIdAsync(int userId)
    {
      try
      {
        // Get user's wallet account
        var walletAccount = await _context.WalletAccounts
            .FirstOrDefaultAsync(w => w.UserID == userId);

        if (walletAccount == null)
        {
          _logger.LogWarning($"No wallet account found for user {userId}");
          return null;
        }

        // Get active shopping cart
        var cart = await _context.ShoppingCarts
            .Include(sc => sc.ShoppingCartItems)
                .ThenInclude(sci => sci.Product)
                    .ThenInclude(p => p.Category)
            .FirstOrDefaultAsync(sc => sc.WalletAccountID == walletAccount.WalletAccountID
                                    && sc.CartStatus == "Active");

        if (cart == null)
        {
          return null;
        }

        return MapToDto(cart);
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, $"Error getting active cart for user {userId}");
        throw;
      }
    }

    /// <summary>
    /// Gets or creates an active cart for a user during login
    /// </summary>
    public async Task<ShoppingCartDto> GetOrCreateActiveCartAsync(int userId)
    {
      try
      {
        var existingCart = await GetActiveCartByUserIdAsync(userId);

        if (existingCart != null)
        {
          return existingCart;
        }

        // Get wallet account
        var walletAccount = await _context.WalletAccounts
            .FirstOrDefaultAsync(w => w.UserID == userId);

        if (walletAccount == null)
        {
          throw new InvalidOperationException($"No wallet account found for user {userId}");
        }

        // Create new cart
        var newCart = new ShoppingCart
        {
          WalletAccountID = walletAccount.WalletAccountID,
          CartStatus = "Active",
          CreatedDateTime = DateTime.UtcNow,
          UpdatedDateTime = DateTime.UtcNow
        };

        _context.ShoppingCarts.Add(newCart);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Created new cart {newCart.ShoppingCartID} for user {userId}");

        return MapToDto(newCart);
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, $"Error creating cart for user {userId}");
        throw;
      }
    }

    /// <summary>
    /// Creates a new active shopping cart after checkout
    /// </summary>
    public async Task<ShoppingCartDto> CreateNewCartAfterCheckoutAsync(int userId)
    {
      try
      {
        var walletAccount = await _context.WalletAccounts
            .FirstOrDefaultAsync(w => w.UserID == userId);

        if (walletAccount == null)
        {
          throw new InvalidOperationException($"No wallet account found for user {userId}");
        }

        var newCart = new ShoppingCart
        {
          WalletAccountID = walletAccount.WalletAccountID,
          CartStatus = "Active",
          CreatedDateTime = DateTime.UtcNow,
          UpdatedDateTime = DateTime.UtcNow
        };

        _context.ShoppingCarts.Add(newCart);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Created new cart {newCart.ShoppingCartID} after checkout for user {userId}");

        return MapToDto(newCart);
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, $"Error creating cart after checkout for user {userId}");
        throw;
      }
    }

    /// <summary>
    /// Adds a product to the shopping cart with stock validation
    /// </summary>
    public async Task<ShoppingCartItemDto> AddItemToCartAsync(int userId, int productId, int quantity)
    {
      try
      {
        // Get or create cart
        var cartDto = await GetOrCreateActiveCartAsync(userId);
        var cart = await _context.ShoppingCarts
            .Include(sc => sc.ShoppingCartItems)
            .FirstOrDefaultAsync(sc => sc.ShoppingCartID == cartDto.ShoppingCartID);

        // Get product
        var product = await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.ProductID == productId);

        if (product == null)
        {
          throw new InvalidOperationException("Product not found");
        }

        if (product.StockQuantity < quantity)
        {
          throw new InvalidOperationException($"Insufficient stock. Available: {product.StockQuantity}");
        }

        // Check if item already exists in cart
        var existingItem = cart.ShoppingCartItems
            .FirstOrDefault(sci => sci.ProductID == productId);

        if (existingItem != null)
        {
          // Update quantity
          int newQuantity = existingItem.Quantity + quantity;

          if (product.StockQuantity < newQuantity)
          {
            throw new InvalidOperationException($"Cannot add more. Max available: {product.StockQuantity}");
          }

          existingItem.Quantity = newQuantity;
          existingItem.UpdatedDateTime = DateTime.UtcNow;
        }
        else
        {
          // Add new item
          var newItem = new ShoppingCartItem
          {
            ShoppingCartsShoppingCartID = cart.ShoppingCartID,
            ProductID = productId,
            Quantity = quantity,
            UnitPrice = product.Price,
            AddedDateTime = DateTime.UtcNow,
            UpdatedDateTime = DateTime.UtcNow
          };

          cart.ShoppingCartItems.Add(newItem);
        }

        cart.UpdatedDateTime = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        var updatedItem = cart.ShoppingCartItems
            .First(sci => sci.ProductID == productId);

        return new ShoppingCartItemDto
        {
          ShoppingCartItemID = updatedItem.ShoppingCartItemID,
          ProductID = product.ProductID,
          ProductName = product.ProductName,
          ProductImage = product.ProductImage,
          CategoryName = product.Category.CategoryName,
          Quantity = updatedItem.Quantity,
          UnitPrice = updatedItem.UnitPrice,
          Subtotal = updatedItem.Quantity * updatedItem.UnitPrice,
          AvailableStock = product.StockQuantity
        };
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, $"Error adding product {productId} to cart for user {userId}");
        throw;
      }
    }

    /// <summary>
    /// Updates the quantity of a cart item
    /// </summary>
    public async Task<ShoppingCartItemDto> UpdateCartItemQuantityAsync(int cartItemId, int newQuantity)
    {
      try
      {
        var cartItem = await _context.ShoppingCartItems
            .Include(sci => sci.Product)
                .ThenInclude(p => p.Category)
            .FirstOrDefaultAsync(sci => sci.ShoppingCartItemID == cartItemId);

        if (cartItem == null)
        {
          throw new InvalidOperationException("Cart item not found");
        }

        if (newQuantity <= 0)
        {
          throw new ArgumentException("Quantity must be greater than 0");
        }

        if (cartItem.Product.StockQuantity < newQuantity)
        {
          throw new InvalidOperationException($"Insufficient stock. Available: {cartItem.Product.StockQuantity}");
        }

        cartItem.Quantity = newQuantity;
        cartItem.UpdatedDateTime = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return new ShoppingCartItemDto
        {
          ShoppingCartItemID = cartItem.ShoppingCartItemID,
          ProductID = cartItem.Product.ProductID,
          ProductName = cartItem.Product.ProductName,
          ProductImage = cartItem.Product.ProductImage,
          CategoryName = cartItem.Product.Category.CategoryName,
          Quantity = cartItem.Quantity,
          UnitPrice = cartItem.UnitPrice,
          Subtotal = cartItem.Quantity * cartItem.UnitPrice,
          AvailableStock = cartItem.Product.StockQuantity
        };
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, $"Error updating cart item {cartItemId}");
        throw;
      }
    }

    /// <summary>
    /// Removes an item from the cart
    /// </summary>
    public async Task<bool> RemoveCartItemAsync(int cartItemId)
    {
      try
      {
        var cartItem = await _context.ShoppingCartItems
            .FirstOrDefaultAsync(sci => sci.ShoppingCartItemID == cartItemId);

        if (cartItem == null)
        {
          return false;
        }

        _context.ShoppingCartItems.Remove(cartItem);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Removed cart item {cartItemId}");
        return true;
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, $"Error removing cart item {cartItemId}");
        throw;
      }
    }

    /// <summary>
    /// Clears all items from a cart
    /// </summary>
    public async Task<bool> ClearCartAsync(int shoppingCartId)
    {
      try
      {
        var cartItems = await _context.ShoppingCartItems
            .Where(sci => sci.ShoppingCartsShoppingCartID == shoppingCartId)
            .ToListAsync();

        _context.ShoppingCartItems.RemoveRange(cartItems);
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Cleared all items from cart {shoppingCartId}");
        return true;
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, $"Error clearing cart {shoppingCartId}");
        throw;
      }
    }

    /// <summary>
    /// Updates the status of a shopping cart
    /// </summary>
    public async Task<bool> UpdateCartStatusAsync(int shoppingCartId, string status)
    {
      try
      {
        var cart = await _context.ShoppingCarts
            .FirstOrDefaultAsync(sc => sc.ShoppingCartID == shoppingCartId);

        if (cart == null)
        {
          return false;
        }

        cart.CartStatus = status;
        cart.UpdatedDateTime = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        _logger.LogInformation($"Updated cart {shoppingCartId} status to {status}");
        return true;
      }
      catch (Exception ex)
      {
        _logger.LogError(ex, $"Error updating cart status for {shoppingCartId}");
        throw;
      }
    }

    /// <summary>
    /// Maps ShoppingCart entity to DTO
    /// </summary>
    private ShoppingCartDto MapToDto(ShoppingCart cart)
    {
      var items = cart.ShoppingCartItems?.Select(sci => new ShoppingCartItemDto
      {
        ShoppingCartItemID = sci.ShoppingCartItemID,
        ProductID = sci.ProductID,
        ProductName = sci.Product?.ProductName ?? "",
        ProductImage = sci.Product?.ProductImage ?? "",
        CategoryName = sci.Product?.Category?.CategoryName ?? "",
        Quantity = sci.Quantity,
        UnitPrice = sci.UnitPrice,
        Subtotal = sci.Quantity * sci.UnitPrice,
        AvailableStock = sci.Product?.StockQuantity ?? 0
      }).ToList() ?? new List<ShoppingCartItemDto>();

      return new ShoppingCartDto
      {
        ShoppingCartID = cart.ShoppingCartID,
        WalletAccountID = cart.WalletAccountID,
        CartStatus = cart.CartStatus,
        CreatedDateTime = cart.CreatedDateTime,
        UpdatedDateTime = cart.UpdatedDateTime,
        Items = items,
        TotalAmount = items.Sum(i => i.Subtotal),
        TotalItems = items.Sum(i => i.Quantity)
      };
    }
  }
}

