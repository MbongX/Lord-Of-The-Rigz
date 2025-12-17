namespace Api.Mappers
{
  using Api.Dto.Products;
  using Api.Dto.Products.Post;
  using Api.Models;
  using Api.Dto.Products.Put;
  using Api.Dto.Products.Patch;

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
    //Put Endpoint
    public static Products ToProductupdateDto(this ProductUpdateDto textUpdateDto)
    {
      return new Products
      {
        CategoryID = (int)textUpdateDto.CategoryID,
        SupplierID = (int)textUpdateDto.SupplierID,
        ProductName = textUpdateDto.ProductName,
        //ProductImage = productRegistrationDto.ProductImage,
        ProductDescription = textUpdateDto.ProductDescription,
        Price = textUpdateDto.Price,
        StockQuantity = textUpdateDto.StockQuantity,
        IsActive = textUpdateDto.IsActive
        //CreatedDateTime = productRegistrationDto.CreatedDateTime
      };
    }

    //Patch Endpoints
    public static Products ToProductImageUpdateDto(this ProductImageUpdateDto prodImageUpdateDto)
    {
      return new Products
      {
        ProductID = prodImageUpdateDto.ProductId,
        //ProductImage = prodImageUpdateDto.ProductImage
      };
    }
  }
}