namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.IO.Pipes;
  using System.Linq;
  using System.Threading.Tasks;
  using Amazon.S3;
  using Amazon.S3.Model;
  using Api.Data;
  using Api.Dto.Products.Post;
  using Api.Dto.Products.Put;
  using Api.Mappers;
  using Api.Models;
  using BunnyCDN.Net.Storage;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;
  using Microsoft.Identity.Client;

  [Route("api/products")]
  [ApiController]
  public class ProductsController : ControllerBase
  {
    //private readonly variable to hold the reference to the database context
    private readonly ApplicationDBContext _context;
    //Inhecting Bunny lib
    private readonly IAmazonS3 _r2Client;
    private readonly IConfiguration _config;
    
    // ctor with dependency injection for the database context
    public ProductsController(ApplicationDBContext context, IAmazonS3 r2Client, IConfiguration config)
    {
      _context = context;
      _r2Client = r2Client;
      _config = config;
      //var categories = _context.Categories;
    }

    //Endpoints
    //all
    [HttpGet("all")]

    public async Task<IActionResult> GetAllProducts()
    {
      var productList = await _context.Products.ToListAsync();
      var listDto = productList.Select(s => s.ToProductDto()); //Mapping can be done here later when DTOs are created       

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
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> RegisterProduct([FromForm] 
    ProductRegistrationDto productDto, IFormFile productImage)
    {
      var bucketName = _config["CloudFlareR2:BucketName"];
      var publicUrl = _config["CloudFlareR2:PublicBucketUrl"];

      //checking if Product Already Exists
      bool productExists = await _context.Products
        .AnyAsync(p => p.ProductName == productDto.ProductName);
      //checking if provided Category ID Exists
      bool categoryIdExists = await _context.Categories
        .AnyAsync(c => c.CategoryID == productDto.CategoryID);
      //checking if provided Supplier ID Exists
      bool supplierIdExists = await _context.Suppliers
        .AnyAsync(s => s.SupplierID == productDto.SupplierID);

      if (productExists)
      {
        return Conflict(new
        {
          message = "Product already exists. " +
          "Please insert a new product into the catalogue/inventory."
        });
      }
      else if (!categoryIdExists)
      {
        return BadRequest("Invalid Category ID provided!");
      }
      else if (!supplierIdExists)
      {
        return BadRequest("Invalid Supplier ID provided!");
      }
      //Checking if the Quantity, Price, SuppId and CatId != null
      if (productDto.StockQuantity <= 0)
      {
        return Conflict(new
        {
          message = "Product stock quantity cannot be null or 0. " +
          "Product Quantity is needed to add new Product into the catalog."
        });
      }
      else if (productDto.Price <= 0)
      {
        return Conflict(new
        {
          message = "Product Price cannot be null or 0. " +
          "Product price value is needed to add new Product into the catalog."
        });
      }
      else if (productDto.SupplierID == null || productDto.SupplierID == 0)
      {
        return Conflict(new
        {
          message = "Product Supplier ID connot be null or empty. " +
          "Product Supplier is needed to add a new Product into the catalog."
        });
      }
      else if (productDto.CategoryID == null || productDto.CategoryID == 0)
      {
        return Conflict(new
        {
          message = "Product Category ID cannot be null por empty. " +
          "Product's Category ID is needed to add a new Product into the catalog."
        });
      }

      //image checking
      else if (productImage == null || productImage.Length == 0)
      {
        return BadRequest("Product image file is required!");
      }

      //let's upload the image to our cloud storage/Pull Zone



      var fileName = $"{Guid.NewGuid()}_{productImage.FileName}";

      using var stream = productImage.OpenReadStream();

      var uploadRequest = new PutObjectRequest
      {
        BucketName = bucketName,
        Key = fileName,
        InputStream = stream,
        ContentType = productImage.ContentType,
        AutoCloseStream = true,
        DisablePayloadSigning = true
      };

      await _r2Client.PutObjectAsync(uploadRequest);

      //else proceed with registering new product in the inventory/catalogue && SAve product Image with CDN URL
      var productRegistrationModel = productDto.ToProductRegistrationDto();
      //Attaching CDN Url to entity
      //manuaully adding image url from our cdn provide
      productRegistrationModel.ProductImage = $"{publicUrl}/{fileName}";
      productRegistrationModel.CreatedDateTime = DateTime.Now;
      //Products

      await _context.Products.AddAsync(productRegistrationModel);
      await _context.SaveChangesAsync();

      return CreatedAtAction(nameof(GetProductByID),
      new {product_id = productRegistrationModel.ProductID}, 
      productRegistrationModel.ToProductDto());
      }
    // PUT Endpoints - Updating endpoints
    [HttpPut("productId={productId}")]
    public  async Task<IActionResult> UpdateProductByID([FromRoute] int productId, 
      [FromBody] ProductUpdateDto updateDto)
    {
      //first before anythin let's verify the product id from url and the one on the body
      // no need for that validation here

      var product = await _context.Products.FirstOrDefaultAsync(x => x.ProductID == productId);
      // Query Categories and Suppliers to check if supplied IDs are valid
      var categories = await _context.Categories.FirstOrDefaultAsync(c => c.CategoryID == updateDto.CategoryID);
      var suppliers = await _context.Suppliers.FirstOrDefaultAsync(s => s.SupplierID == updateDto.SupplierID);

      if(product == null)
      {
        return NotFound();        
      }

      //let's check the body's data before insertion into the db to prevent security issues
      //On the below we checking if the supplied Prod Name is the same as the one in the db

      // -- update to switch statements for performance
      if (updateDto.ProductName == null || updateDto.ProductName != product.ProductName)
      {
        return Conflict(new { message = "Product name must match the current that is being updated!" });
      }
      else if (updateDto.StockQuantity <= 0)
      {
        return Conflict(new { messgae = "Product stock quantity cannot be updated to a null value or 0!" });
      }
      else if (updateDto.Price <= 0)
      {
        return Conflict(new { message = "Product price cannot be updated to a null value or a value less than 1!" });
      }
      else if (updateDto.SupplierID == null || updateDto.SupplierID == 0)
      {
        return Conflict(new { message = "Product cannot be updated with a non existant Supplier, or a supplier ID of 0!" });
      }
      else if (suppliers == null)
      {
        return BadRequest("Invalid supplier provided!");
      }
      else if (updateDto.CategoryID == null || updateDto.CategoryID == 0)
      {
        return Conflict(new { message = "Product connot be updated with a non existant Category, or a category ID of 0!" });
      }
      else if (categories == null)
      {
        return BadRequest("Invalid category provided!");
      }
      //for now we cannot change the category of a product using PUT
      else if (updateDto.CategoryID != updateDto.CategoryID)
      {
        return Conflict(new { message = "Invalid category ID provided!" });
      }

      product.CategoryID = (int)updateDto.CategoryID;
      product.SupplierID = (int)updateDto.SupplierID;
      product.ProductName = updateDto.ProductName;
      product.ProductImage = updateDto.ProductImage;
      product.ProductDescription = updateDto.ProductDescription;
      product.Price = updateDto.Price;
      product.DiscountPercentage = updateDto.DiscountPercentage;
      product.StockQuantity = updateDto.StockQuantity;
      product.IsActive = updateDto.IsActive;

      await _context.SaveChangesAsync();

      return Ok(product.ToProductDto());
    }

    //need to refactor
    [HttpDelete("pid={product_id}")]
    public async Task<IActionResult> DeleteProductByID([FromRoute] int product_id)
    {
      var product = await _context.Products.FirstOrDefaultAsync(x => x.ProductID == product_id);

      if (product == null)
      {
        return NotFound();        
      }

      _context.Products.Remove(product);
      await _context.SaveChangesAsync();   

      return NoContent();
    } 
  }
}
