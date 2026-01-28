using Api.Dto.ShoppingCarts;
using Api.Dto.ShoppingCarts.Items;

namespace Api.Services.Interfaces 
{
  /// <summary>
  /// Interface for shopping cart operations
  /// </summary>
  public interface IShoppingCartService
  {
    /// <summary>
    /// Gets the active shopping cart for a user by their wallet account ID
    /// </summary>
    Task<ShoppingCartDto> GetActiveCartByUserIdAsync(int userId);

    /// <summary>
    /// Gets or creates an active cart for a user
    /// </summary>
    Task<ShoppingCartDto> GetOrCreateActiveCartAsync(int userId);

    /// <summary>
    /// Creates a new active shopping cart after checkout
    /// </summary>
    Task<ShoppingCartDto> CreateNewCartAfterCheckoutAsync(int userId);

    /// <summary>
    /// Adds a product to the shopping cart
    /// </summary>
    Task<ShoppingCartItemDto> AddItemToCartAsync(int userId, int productId, int quantity);

    /// <summary>
    /// Updates the quantity of a cart item
    /// </summary>
    Task<ShoppingCartItemDto> UpdateCartItemQuantityAsync(int cartItemId, int newQuantity);

    /// <summary>
    /// Removes an item from the cart
    /// </summary>
    Task<bool> RemoveCartItemAsync(int cartItemId);

    /// <summary>
    /// Clears all items from a cart
    /// </summary>
    Task<bool> ClearCartAsync(int shoppingCartId);

    /// <summary>
    /// Updates cart status
    /// </summary>
    Task<bool> UpdateCartStatusAsync(int shoppingCartId, string status);
  }
}

