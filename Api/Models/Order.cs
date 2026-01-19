namespace Api.Models
{
  public class Order
  {
    public int OrderID { get; set; }

    public int WalletAccountID { get; set; }
    public WalletAccounts WalletAccount { get; set; }

    public decimal TotalAmount { get; set; }

    // Pending | Paid | Cancelled | Refunded (future-safe)
    public string Status { get; set; } = "Pending";

    public DateTime CreatedDateTime { get; set; } = DateTime.UtcNow;

    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
  }
}