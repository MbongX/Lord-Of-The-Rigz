namespace Api.Dto.Products.Put
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.ComponentModel.DataAnnotations.Schema;
  using System.Linq;
  using System.Threading.Tasks;
  public class ProductUpdateDto
  {
    [Required(ErrorMessage = "Product Name is required")]
    [StringLength(100, MinimumLength = 2, ErrorMessage = "Product Name must be between 2 and 100 characters")]
    public string ProductName { get; set; } = string.Empty;
    [Required(ErrorMessage="Product Image is required and cannot be null/empty.")]
    public required string ProductImage { get; set; }
    [Required(ErrorMessage = "Product Description is required")]
    [StringLength(500, MinimumLength = 20, ErrorMessage = "Product Description must be between 20 and 500 characters")]
    public string ProductDescription { get; set; } = string.Empty;
    [Required(ErrorMessage = "Price is required")]
    //[Range(0.01, 999999.99, ErrorMessage = "Price must be between 0.01 and 999,999.99")]
    [Column(TypeName = "decimal(6,2)")]
    public decimal Price { get; set; }
    //[Range(0.01, 100.00, ErrorMessage = "Discount Percentage must be between 0.01 and 100.00")]
    [Column(TypeName = "decimal(3,2)")]
    public decimal DiscountPercentage { get; set; }
    public int StockQuantity { get; set; } = 0;
    public bool IsActive { get; set; } = false;
    public int? SupplierID { get; set; }
    public int? CategoryID { get; set; }
    //public DateTime CreatedDateTime { get; set; } = DateTime.Now;  
  }
}