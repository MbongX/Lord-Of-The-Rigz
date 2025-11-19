using System.Reflection.Metadata.Ecma335;

namespace Api.Mappers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Dto.Products;
    using Api.Dto.Products.Post;
    using Api.Models;

    public static class ProductsMappers
  {
    public static ProductsDto ToProductDto(this Products ProductModel)
    {
      //Get request Mapper
      return new ProductsDto
      {
        ProductID = ProductModel.ProductID,
        CategoryID = (int)ProductModel.CategoryID,
        SupplierID = (int)ProductModel.SupplierID,
        ProductName = ProductModel.ProductName,
        ProductImage = ProductModel.ProductImage,
        Price = ProductModel.Price,
        DiscountPercentage = ProductModel.DiscountPercentage,
        StockQuantity = ProductModel.StockQuantity,
        IsActive = ProductModel.IsActive,
        CreatedDateTime = ProductModel.CreatedDateTime
      };        
    }
    //Post endpoint mapper
    public static Products ToProductRegistrationDto(this ProductRegistrationDto productRegistrationDto)
    {
      return new Products
      {
        CategoryID = productRegistrationDto.CategoryID,
        SupplierID = productRegistrationDto.SupplierID,
        ProductName = productRegistrationDto.ProductName,
        ProductImage = productRegistrationDto.ProductImage,
        ProductDescription = productRegistrationDto.ProductDescription,
        Price = productRegistrationDto.Price,
        StockQuantity = productRegistrationDto.StockQuantity,
        IsActive = productRegistrationDto.IsActive
        //CreatedDateTime = productRegistrationDto.CreatedDateTime
      };

    }
  }
}