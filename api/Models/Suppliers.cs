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
    [StringLength(80, MinimumLength = 3)]
    public string SupplierName { get; set; } = string.Empty;
    [StringLength(60, MinimumLength = 3)]
    public string ContactPerson { get; set; } = string.Empty;
    [StringLength(10)]
    [Phone]
    public string Phone { get; set; } = string.Empty;
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
    [StringLength(255, MinimumLength = 25)]
    public string Address { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now; //Sneaked-In
    public DateTime LastUpdatedDateTime { get; set; } = DateTime.Now; //Sneaked-In


    //Navigation Properties || Links
    public List<Products> Products { get; set; } = new List<Products>();
  }
}