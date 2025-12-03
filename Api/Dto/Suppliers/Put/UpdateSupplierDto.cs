namespace Api.Dto.Suppliers.Put
{
  using System.ComponentModel.DataAnnotations;
  public class UpdateSupplierDto
  {
    [Required]
    public int SupplierID { get; set; }
    [Required]
    [StringLength(80, MinimumLength = 3, ErrorMessage = "Supplier name cannot be null/empty")]
    public string SupplierName { get; set; } = string.Empty;
    [Required]
    [StringLength(60, MinimumLength = 3, ErrorMessage = "Cantact name cannot be null/empty")]
    public string ContactPerson { get; set; } = string.Empty;
    [Required]
    [StringLength(10)]
    [Phone]
    public string Phone { get; set; } = string.Empty;
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
    [Required]
    [StringLength(255, MinimumLength = 25)]
    public string Address { get; set; } = string.Empty;
  }
}
