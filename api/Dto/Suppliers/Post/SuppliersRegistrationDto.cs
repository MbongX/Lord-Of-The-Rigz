namespace api.Dto.Suppliers.Post
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.Linq;
  using System.Threading.Tasks;
  public class SuppliersRegistrationDto
  {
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
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime LastUpdatedDateTime { get; set; } = DateTime.Now;
  }
}
