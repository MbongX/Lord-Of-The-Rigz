using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System.ComponentModel.DataAnnotations.Schema;

namespace api.Models
{
    public class Products
    {
        public int ProductID { get; set; }
        public int CategoryID { get; set; } //FK -> Categories.CategoryID
        public int SupplierID { get; set; } //FK -> Suppliers.SupplierID
        public string ProductName { get; set; } = string.Empty;
        public string ProductImage { get; set; } = string.Empty; //will use Cloudflare CDN for storing and reading images
        [Column(TypeName = "decimal(20,2)")]
        public decimal Price { get; set; }
        [Column(TypeName = "decimal(20,2)")]
        public decimal DiscountPercentage { get; set; }
        public int StockQuantity { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    }
}