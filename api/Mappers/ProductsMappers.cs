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
    public static ProductsDto ToProductDto(this Products productModel)
    {
      //Get request Mapper
      return new ProductsDto
      {
        ProductID = productModel.ProductID,
        CategoryID = (int)productModel.CategoryID,
        SupplierID = (int)productModel.SupplierID,
        ProductName = productModel.ProductName,
        ProductImage = productModel.ProductImage,
        ProductDescription = productModel.ProductDescription,
        Price = productModel.Price,
        DiscountPercentage = productModel.DiscountPercentage,
        StockQuantity = productModel.StockQuantity,
        IsActive = productModel.IsActive,
        CreatedDateTime = productModel.CreatedDateTime
      };        
    }
    //Post endpoint mapper
    public static Products ToProductRegistrationDto(this ProductRegistrationDto productRegistrationDto)
    {
      return new Products
      {
        CategoryID = (int)productRegistrationDto.CategoryID,
        SupplierID = (int)productRegistrationDto.SupplierID,
        ProductName = productRegistrationDto.ProductName,
        //ProductImage = productRegistrationDto.ProductImage,
        ProductDescription = productRegistrationDto.ProductDescription,
        Price = productRegistrationDto.Price,
        StockQuantity = productRegistrationDto.StockQuantity,
        IsActive = productRegistrationDto.IsActive
        //CreatedDateTime = productRegistrationDto.CreatedDateTime
      };

    }
  }
}