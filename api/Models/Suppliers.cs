namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.Linq;
  using System.Threading.Tasks;

  public class Suppliers
  {
    [Key]
    public int SupplierID { get; set; }
    [Required]
    public string SupplierName { get; set; } = string.Empty;
    public string ContactPerson { get; set; } = string.Empty;
    [Required]
    public string Phone { get; set; } = string.Empty;
    [Required]
    public string Email { get; set; } = string.Empty;
    [Required]
    [StringLength(255,MinimumLength = 20)]
    public string Address { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
        //Navigation Properties || Links
    public List<Products> Products { get; set; } = new List<Products>();
  }
}