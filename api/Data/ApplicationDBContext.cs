namespace Api.Data
{
  using Api.Models;
  using Microsoft.EntityFrameworkCore;
  public class ApplicationDBContext:DbContext
  {
    /*The below implementations uses the generic DbContextOptions type instead of the strongly 
      typed one(DbContextOptions<ApplicationDBContext>).
      Thus this mismatch prevents the dependancy injection container from properly resolving 
      and injecting the options when running "dotnet-ef migrations add init" command.
      Further when i register the DbContext in Program.cs using AddDbContext<AppliacationDBContext>(), 
      the framework creates "DbContextOptions<ApplicationDBContext>" specifically,
      but since my constructor expects the non-generic DbContextOptions. 
      -> this raises the following exception :
      Unable to create a 'DbContext' of type 'RuntimeType'. The exception 'Unable to 
      resolve service for type 'Microsoft.EntityFrameworkCore.DbContextOptions' while 
      attempting to activate 'api.Data.ApplicationDBContext'.' was thrown while 
      attempting to create an instance. 
      For the different patterns supported at design time, 
      see https://go.microsoft.com/fwlink/?linkid=851728
            
      public ApplicationDBContext(DbContextOptions dbContextOptions) : base(dbContextOptions)
      {
            //We'll leave empty for now
      }
    */

    //using the stringly typed generic version of DbContextoptions
    public ApplicationDBContext(DbContextOptions<ApplicationDBContext> dbContextOptions) : base(dbContextOptions)
    {
    //We'll leave empty for now
    }

    //Next we need to define our dbsets (Tables) 
    public DbSet<Users> Users { get; set; }
    public DbSet<UserRoles> UserRoles { get; set; }
    public DbSet<Roles> Roles { get; set; }
    public DbSet<Permissions> Permissions { get; set; }
    //public DbSet<WalletAccounts> WalletAccounts { get; set; } -> no relationships yet
    public DbSet<ShoppingCarts> ShoppingCarts { get; set; }
    public DbSet<Products> Products { get; set; }
    public DbSet<Suppliers> Suppliers { get; set; }
    public DbSet<Categories> Categories { get; set; }
    public DbSet<WalletAccounts> WalletAccounts { get; set; }
    public DbSet<RolePermissions> RolePermissions { get; set; }
    public DbSet<RefreshToken> RefreshTokens { get; set; }
  }
}