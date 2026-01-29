using Api.Dto.Categories;
using Api.Dto.Categories.Post;
using Api.Dto.Categories.Put;
using Api.Models;

namespace Api.Mappers
{
  public static class CategoriesMappers
  {
    //Mapping Methods
    //Get Mapper
    public static CategoriesDto ToCategoryDto(this Categories categoryModel)
    {
      return new CategoriesDto
      { 
        CategoryID = categoryModel.CategoryID,
        CategoryName = categoryModel.CategoryName,
        Description = categoryModel.Description
      };
    }

    //Post Mapper
    public static Categories ToCreateCategoriesDto(this CreateCategoriesDto createDto)
    {
      return new Categories 
      {
        CategoryName = createDto.CategoryName,
        Description = createDto.Description
      };
    }

    //Put mapper
    public static Categories ToUpdateCategoriesDto(this UpdateCategoriesDto updateDto)
    {
      return new Categories 
      {
      CategoryName = updateDto.CategoryName,
      Description = updateDto.Description
      };
    }

    //Patch

    //Delete


  }
}