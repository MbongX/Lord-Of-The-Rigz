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
    public string SupplierName { get; set; } = string.Empty;
    [Required]
    public string ContactPerson { get; set; } = string.Empty;
    [Required]
    public string Phone { get; set; } = string.Empty;
    [Required]
    public string Email { get; set; } = string.Empty;
    [Required]
    public string Address { get; set; } = string.Empty;
  }
}
