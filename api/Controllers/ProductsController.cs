namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.IO.Pipes;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.Products.Post;
  using Api.Dto.Products.Put;
  using Api.Mappers;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;
  using Microsoft.Identity.Client;

  public class ProductsController : ControllerBase
  {
    //private readonly variable to hold the reference to the database context
    private readonly ApplicationDBContext _context;
    // ctor with dependency injection for the database context
    public ProductsController(ApplicationDBContext context)
    {
      _context = context;
    }

    //Endpoints
    //all
    [HttpGet("all")]
    public async Task<IActionResult> GetAllProducts()
    {
      var productList = await _context.Products.ToListAsync();
      var listDto = productList.Select(s => s); //Mapping can be done here later when DTOs are created       

      return Ok(productList);
    }
    //by id
    [HttpGet("pid={product_id}")]
    public async Task<IActionResult> GetProductByID([FromRoute] int product_id)
    {
      //Need to handle edge cases where pid is null or invalid
      var product = await _context.Products.FindAsync(product_id);

      //What to do if the product is not found ?
      if (product == null)
      {
        return NotFound(); // generic 404 response with no body
      }
      else
      {
        return Ok(product);
      }
    }

    //Get Products by CatID
    [HttpGet("cid={catId}")]
    public async Task<IActionResult> GetProductsByCategoryID([FromRoute] int catId)
    {
      var productsByCategory = await _context.Products
        .Where(p => p.CategoryID == catId)
        .ToListAsync();

      //Checking if we have data
      if (productsByCategory == null || !productsByCategory.Any())
      {
        return NotFound($"No products found for Category ID : {catId}");
      }
      else
      {
        return Ok(productsByCategory);
      }
    }

    // Get Products by SupplierID
    [HttpGet("sid={supplierID}")]
    public async Task<IActionResult> GetProductsBySupplierID([FromRoute] int supplierID)
    {
      //check if there are any product under the given Supplier ID
      var productsBySupplier = await _context.Products
        .Where(ps => ps.SupplierID == supplierID)
        .ToListAsync();

      //check if we have data within our list
      if (productsBySupplier == null || productsBySupplier.Any())
      {
        return NotFound($"No Products found under Supplirt : {supplierID}!");
      }
      else 
      {
        return Ok(productsBySupplier);
      }
    }


    //Post aka Create a new product(s)
    [HttpPost("register")]
    public async Task<IActionResult> RegisterProduct([FromBody] ProductRegistrationDto productDto)
    {
      //checking if Product Already Exists
      bool productExists = await _context.Products
        .AnyAsync(p => p.ProductName == productDto.ProductName);  

      if (productExists)
      {
        return Conflict(new { message = "Product already exists. Please insert a new product into the catalogue/inventory."});            
      }

      //else proceed with registering new product in the inventory/catalogue
      var productRegistrationModel = productDto.ToProductRegistrationDto();
      await _context.Products.AddAsync(productRegistrationModel);
      await _context.SaveChangesAsync();

      return CreatedAtAction(nameof(GetProductByID),
      new {product_id = productRegistrationModel.ProductID}, productRegistrationModel.ToProductDto());
      }

    [HttpPut("productId={product_id}")]
    public IActionResult UpdateProductByID([FromRoute] int product_id, [FromBody] ProductUpdateDto updateDto)
    {
      var product = _context.Products.FirstOrDefault(x => x.ProductID == product_id);

      if(product == null)
      {
        return NotFound();        
      }

      product.CategoryID = updateDto.CategoryID;
      product.SupplierID = updateDto.SupplierID;
      product.ProductName = updateDto.ProductName;
      product.ProductImage = updateDto.ProductImage;
      product.ProductDescription = updateDto.ProductDescription;
      product.Price = updateDto.Price;
      product.DiscountPercentage = updateDto.DiscountPercentage;
      product.StockQuantity = updateDto.StockQuantity;
      product.IsActive = updateDto.IsActive;

      _context.SaveChanges();

      return Ok(product.ToProductDto());
    }
    //need to refactor
    [HttpDelete("pid={product_id}")]
    public IActionResult DeleteProductByID([FromRoute] int product_id)
    {
      var product = _context.Products.FirstOrDefault(x => x.ProductID == product_id);

      if (product == null)
      {
        return NotFound();        
      }

      _context.Products.Remove(product);
      _context.SaveChanges();   

      return NoContent();
    } 
  }
}
