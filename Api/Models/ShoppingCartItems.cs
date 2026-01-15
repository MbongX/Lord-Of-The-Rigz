namespace Api.Models
{
    using System;
    using System.ComponentModel.DataAnnotations;
    using System.ComponentModel.DataAnnotations.Schema;

    public class ShoppingCartItems
    {
        [Key]
        public int ShoppingCartItemID { get; set; }

        [Required]
        public int ShoppingCartID { get; set; }

        [Required]
        public int ProductID { get; set; }

        [Required]
        public int Quantity { get; set; }

        [Column(TypeName = "decimal(20,2)")]
        public decimal UnitPrice { get; set; }

        public DateTime AddedDateTime { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedDateTime { get; set; } = DateTime.UtcNow;

        // Navigation
        public ShoppingCarts ShoppingCarts { get; set; }
        public Products Product { get; set; }
    }
}