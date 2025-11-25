namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.Linq;
  using System.Threading.Tasks;

  public class Categories
  {
    //Add the [Key] data annotation to explicitly mark CategoryID as the primary key
    //this is to resolve the error when migration raised that categories 
    //requires a primary key due to the absence of conventionally named primary key property.
    [Key]
    public int CategoryID { get; set; } //PK
    [Required]
    public string CategoryName { get; set; } = string.Empty;
    [Required]
    [StringLength(255, MinimumLength = 10)]
    public string Description { get; set; } = string.Empty;
    //To establish to 1:* relationships with the Products entity
    public List<Products> Products { get; set; } = new List<Products>();
  }
}