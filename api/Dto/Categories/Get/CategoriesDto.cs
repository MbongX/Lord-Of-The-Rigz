namespace Api.Dto.Categories
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  public class CategoriesDto
  {
    public int CategoryID { get; set; } //PK
    public string CategoryName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
  }
}