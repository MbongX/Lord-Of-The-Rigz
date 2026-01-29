namespace Api.Data
{
  using Api.Models;
  using Microsoft.EntityFrameworkCore;

  /// <summary>
  /// EF Core database context for the application containing DbSet properties for each entity.
  /// </summary>
  /// <remarks>
  /// Register this context with the DI container using AddDbContext&lt;ApplicationDBContext&gt; in Program.cs.
  /// Use a design-time factory when running EF tools from a class library or when DI cannot be resolved.
  /// </remarks>
  public class ApplicationDBContext : DbContext
  {
    /// <summary>
    /// Initializes a new instance of <see cref="ApplicationDBContext"/> using the provided options.
    /// </summary>
    /// <param name="dbContextOptions">The options used to configure the context (provider, connection string, etc.).</param>
    public ApplicationDBContext(DbContextOptions<ApplicationDBContext> dbContextOptions) : base(dbContextOptions)
    {
    }

    /// <summary>Users table.</summary>
    public DbSet<Users> Users { get; set; }

    /// <summary>User roles join table.</summary>
    public DbSet<UserRoles> UserRoles { get; set; }

    /// <summary>Roles table.</summary>
    public DbSet<Roles> Roles { get; set; }

    /// <summary>Permissions table.</summary>
    public DbSet<Permissions> Permissions { get; set; }

    /// <summary>Shopping carts table.</summary>
    public DbSet<ShoppingCarts> ShoppingCarts { get; set; }
    
    /// <summary>Shopping Carts Items table</summary>
    public DbSet<ShoppingCartItems> ShoppingCartItems { get; set; }
    
    /// <summary>Products table.</summary>
    public DbSet<Products> Products { get; set; }

    /// <summary>Suppliers table.</summary>
    public DbSet<Suppliers> Suppliers { get; set; }

    /// <summary>Categories table.</summary>
    public DbSet<Categories> Categories { get; set; }

    /// <summary>Wallet accounts table.</summary>
    public DbSet<WalletAccounts> WalletAccounts { get; set; }

    /// <summary>Wallet transactions table.</summary>
    public DbSet<WalletTransaction> WalletTransactions { get; set; }

    /// <summary>Role-permissions join table.</summary>
    public DbSet<RolePermissions> RolePermissions { get; set; }

    /// <summary>Refresh tokens table.</summary>
    public DbSet<RefreshToken> RefreshTokens { get; set; }

    public DbSet<Order> Orders { get; set; }
    public DbSet<OrderItem> OrderItems { get; set; }

  }
}
