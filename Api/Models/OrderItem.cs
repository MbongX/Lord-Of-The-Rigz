using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models
{
  public class OrderItem
  {
    public int OrderItemID { get; set; }

    public int OrderID { get; set; }
    public Order Order { get; set; }

    public int ProductID { get; set; }

    // Alias for compatibility
    [NotMapped]
    public int ProductId
    {
      get => ProductID;
      set => ProductID = value;
    }

    public Products Product { get; set; }

    public int Quantity { get; set; }
    [Column(TypeName = "decimal(20, 2)")]
    public decimal Price { get; set; }

    // ADD ALIAS - UnitPrice maps to Price
    [NotMapped]
    public decimal UnitPrice
    {
      get => Price;
      set => Price = value;
    }
  }
}
