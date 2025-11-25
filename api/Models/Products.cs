namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  using System.Linq;
  using System.Threading.Tasks;

  public class Products
  {
    [Key]
    [Column("ProductID")]
    public int ProductID { get; set; }
        
    public int? CategoryID { get; set; } 
    //FK -> Categories.CategoryID
    public int? SupplierID { get; set; } 
    //FK -> Suppliers.SupplierID || nullable to allow products without a 
    //supplier -> or with a supplier yet to be assigned
    [Required]
    public string ProductName { get; set; } = string.Empty;
    [Required]
    public string ProductImage { get; set; } = string.Empty; 
    //will use Cloudflare CDN for storing and reading images
    [Required]
    [StringLength(255, MinimumLength = 10)]
    public string ProductDescription { get; set;} = string.Empty;    
    [Required]
    [Column(TypeName = "decimal(10,2)")]
    public decimal Price { get; set; }
    [Required]
    [Column(TypeName = "decimal(6,2)")]
    public decimal DiscountPercentage { get; set; }
    [Required]
    public int StockQuantity { get; set; }
    [Required]
    public bool IsActive { get; set; }
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    //Navigation Properties
    // Starting off with the category relationship | 
    // since the foreign key linking to the categories entity is already present 
    // i can proceed further with implementing the navigation link
    public Categories? Category { get; set; } 
    //This link will be set to nullable(foreign key) due to its 
    // relationship of 0..1:* with the Categories entity
    // Setting up the supplier relationship | since the foreign key linking to the suppliers entity
    // is already present i can proceed further with implementing the navigation link
    public Suppliers? Suppliers { get; set; } 
    //This link will be set to nullable(foreign key) 
    //due to its relationship of 0..1:* with the Suppliers entity
    public List<ShoppingCarts> ShoppingCarts { get; set; } = new List<ShoppingCarts>();
  }
}