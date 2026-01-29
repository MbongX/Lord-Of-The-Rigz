namespace Api.Models
{
    using System;
    using System.Collections.Generic;
    using System.ComponentModel.DataAnnotations;

    public class ShoppingCarts
    {
        [Key]
        public int ShoppingCartID { get; set; }

        [Required]
        public int WalletAccountID { get; set; }

        [Required]
        [MaxLength(50)]
        public string CartStatus { get; set; } = "Active";

        public DateTime CreatedDateTime { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedDateTime { get; set; } = DateTime.UtcNow;

        // Navigation
        public WalletAccounts WalletAccount { get; set; }
        public ICollection<ShoppingCartItems> Items { get; set; } = new List<ShoppingCartItems>();
    }
}