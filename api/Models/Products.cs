namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;

  public class Products
  {
    [Key]
    [Column("ProductID")]
    public int ProductID { get; set; }
        
    public int CategoryID { get; set; }
    //FK -> Categories.CategoryID

    public int SupplierID { get; set; } 
    //FK -> Suppliers.SupplierID || nullable to allow products without a 
    //supplier -> or with a supplier yet to be assigned
    public string ProductName { get; set; } = string.Empty;
    // ADD Alias for compatibility
    [NotMapped]
    public string Name
    {
      get => ProductName;
      set => ProductName = value;
    }

    public string ProductImage { get; set; } = string.Empty; 
    //will use Cloudflare CDN for storing and reading images
    public string ProductDescription { get; set;} = string.Empty;    
    [Column(TypeName = "decimal(10,2)")]
    public decimal Price { get; set; }
    [Column(TypeName = "decimal(5,2)")]
    public decimal DiscountPercentage { get; set; }
    public int StockQuantity { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedDateTime { get; set; } = DateTime.Now; // need a lastupdated field :(
    //Navigation Properties
    // Starting off with the category relationship | 
    // since the foreign key linking to the categories entity is already present 
    // i can proceed further with implementing the navigation link
    [ForeignKey(nameof(CategoryID))]
    public Categories Category { get; set; }
    //This link will be set to nullable(foreign key) due to its 
    // relationship of 0..1:* with the Categories entity
    // Setting up the supplier relationship | since the foreign key linking to the suppliers entity
    // is already present i can proceed further with implementing the navigation link
    [ForeignKey(nameof(SupplierID))]
    public Suppliers Suppliers { get; set; } 
    //This link will be set to nullable(foreign key) 
    //due to its relationship of 0..1:* with the Suppliers entity
    public List<ShoppingCarts> ShoppingCarts { get; set; } = new List<ShoppingCarts>();
  }
}