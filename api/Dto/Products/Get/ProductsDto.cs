namespace Api.Dto.Products
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  public class ProductsDto
  {  
    public int ProductID { get; set; }    
    public int CategoryID { get; set; } 
    public int? SupplierID { get; set; } 
    public string ProductName { get; set; }
    public string ProductImage { get; set; } 
    public string ProductDescription { get; set;}
    public decimal Price { get; set; }
    public decimal DiscountPercentage { get; set; }
    public int StockQuantity { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedDateTime { get; set; }
  }
}