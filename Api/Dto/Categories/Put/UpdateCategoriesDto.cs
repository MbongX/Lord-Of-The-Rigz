namespace Api.Dto.Categories.Put
{
  public class UpdateCategoriesDto
  {
    public int CategoryID { get; set; } //PK
    public string CategoryName { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
  }
}
