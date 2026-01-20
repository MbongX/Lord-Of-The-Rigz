namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations.Schema;

  public class Order
  {
    public int OrderID { get; set; }

    public int WalletAccountID { get; set; }

    [ForeignKey("WalletAccountID")]
    public WalletAccounts WalletAccount { get; set; }
    [Column(TypeName = "decimal(20, 2)")]
    public decimal TotalAmount { get; set; }

    public string Status { get; set; } = "Pending";

    [NotMapped]
    public string OrderStatus { get => Status; set => Status = value; }

    public DateTime CreatedDateTime { get; set; } = DateTime.UtcNow;

    [NotMapped]
    public DateTime OrderDate { get => CreatedDateTime; set => CreatedDateTime = value; }

    public string PaymentMethod { get; set; } = "Wallet";

    public int? UserId { get; set; }

    [ForeignKey("UserId")]
    public Users? User { get; set; }

    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
  }
}
