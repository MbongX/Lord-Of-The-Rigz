

namespace Api.Controllers
{
  using System;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.Products.Post;
  using Api.Dto.Products.Put;
  using Api.Dto.Products.Patch;
  using Api.Mappers;
  using Api.Services.Storage.Interfaces;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;

  [Route("api/products")]
  [ApiController]
  public class ProductsController : ControllerBase
  {
    //private readonly variable to hold the reference to the database context
    private readonly ApplicationDBContext _context;
    //Inheriting Bunny lib/Amazon S3
    //private readonly IAmazonS3 _r2Client;
    //private readonly IConfiguration _config;
    private readonly ICloudflareR2Services _r2StorageServices;
    
    // ctor with dependency injection for the database context
    public ProductsController(ApplicationDBContext context, ICloudflareR2Services r2StorageServices)
    {
      _context = context;
      _r2StorageServices = r2StorageServices;
      //_config = config;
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
      if (productsByCategory == null || productsByCategory.Count == 0)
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
      if (productsBySupplier == null || productsBySupplier.Count == 0)
      {
        return NotFound($"No Products found under Supplier : {supplierID}!");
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
      /*
       * bucketName was only used in the PutObjectRequest → now handled inside R2StorageService.
       * publicUrl was only used to build the final image URL → now returned directly from _storageService.UploadAsync().
       */
      // var bucketName = _config["CloudFlareR2:BucketName"];
      // var publicUrl = _config["CloudFlareR2:PublicBucketUrl"];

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
      else if (productDto.SupplierID is null or 0)
      {
        return Conflict(new
        {
          message = "Product Supplier ID connot be null or empty. " +
          "Product Supplier is needed to add a new Product into the catalog."
        });
      }
      else if (productDto.CategoryID is null or 0)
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
      // Checking MIME Type
      else if (!productImage.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
      {
        return BadRequest("Only image uploads are allowed!");
      }

      try
      {
        //open stream

        //let's upload the image to our cloud storage/Pull Zone
        await using var stream = productImage.OpenReadStream();
        // Generate unique key: products/{productId}/{timestamp}_{filename}
        // Note: productId doesn't exist yet, so I'll guid or timestamp
        var safeFileName = Path.GetFileName(productImage.FileName);
        var objectKey = $"products/{Guid.NewGuid()}_{safeFileName}";

        //upload to R2 via ICloudflareR2Services
        var imageUrl = await _r2StorageServices.UploadAsync(
          stream,
          productImage.ContentType,
          objectKey
        );

        //Proceed with registering new product in the inventory/catalogue && Save product Image with CDN URL
        var productRegistrationModel = productDto.ToProductRegistrationDto();
        //Attaching CDN Url to entity
        //manuaully adding image url from our cdn provide
        productRegistrationModel.ProductImage = imageUrl; //using returned
        productRegistrationModel.CreatedDateTime = DateTime.Now;

        //Products
        await _context.Products.AddAsync(productRegistrationModel);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetProductByID),
          new {product_id = productRegistrationModel.ProductID},
          productRegistrationModel.ToProductDto());
      }
      catch (Exception ex)
      {
        // Note to future optimizations
        // Log the error if logging is set up
        // _logger.LogError($"Image upload failed: {ex.Message}");
        return StatusCode(500, new {message = "Image upload failed.", error = ex.Message});
      }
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
      else if (updateDto.SupplierID is null or 0)
      {
        return Conflict(new { message = "Product cannot be updated with a non existant Supplier, or a supplier ID of 0!" });
      }
      else if (suppliers == null)
      {
        return BadRequest("Invalid supplier provided!");
      }
      else if (updateDto.CategoryID is null or 0)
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
      //product.ProductImage = updateDto.ProductImage;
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
      var productToDelte = await _context.Products.FirstOrDefaultAsync(x => x.ProductID == product_id);

      if (productToDelte == null)
      {
        return NotFound();        
      }

      _context.Products.Remove(productToDelte);
      await _context.SaveChangesAsync();   

      return Ok("Product removed successfully");
    }

    //Patch Endpoint
    [HttpPatch("productImage")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UpdateProductImage([FromForm] ProductImageUpdateDto imageUpdateDto, IFormFile productImage)
    {

      //validations
      //is url id == form id ?
      //if (productId != imageUpdateDto.ProductId)
      //{
      //  return BadRequest("Invalid Request!");
      //}


      //check if product ID exists
      bool prodIdExists = await _context.Products
        .AnyAsync(x => x.ProductID == imageUpdateDto.ProductId);

      switch (prodIdExists)
      {
        case false:
          return BadRequest("Invalid product provided!");
        case true when (productImage == null || productImage.Length == 0):
          return BadRequest("Image file is required!");
        case true when (productImage != null || productImage.Length != 0) &&
                       (!productImage.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase)):
          return BadRequest("Only image files are allowed!");
      }

      //else get product to update
      var productToUpdate = await _context.Products.FirstOrDefaultAsync(p => p.ProductID == imageUpdateDto.ProductId);

      //delete old image first
      if (!string.IsNullOrWhiteSpace(productToUpdate.ProductImage))
      {
        var oldObjectKey = _r2StorageServices.ExtractObjectKeyFromUrl(productToUpdate.ProductImage);

        //deleting old image from storage
        if (!string.IsNullOrWhiteSpace(oldObjectKey))
        {
          await _r2StorageServices.DeleteAsynce(oldObjectKey);
        }
      }

      //upload new image
      await using var stream = productImage.OpenReadStream();
      var safeFileName = Path.GetFileName(productImage.FileName);
      var objectKey = $"products/{Guid.NewGuid()}_{safeFileName}";

      //obtain new url for uploaded Image
      var imageUrl = await _r2StorageServices.UploadAsync (
        stream,
        productImage.ContentType,
        objectKey
      );

      //Mapping using mappers
      var productImageToUpdate = imageUpdateDto.ToProductImageUpdateDto();
      //assign new url for uploaded image
      productImageToUpdate.ProductImage = imageUrl;

      // Update existing product
      productToUpdate.ProductImage = productImageToUpdate.ProductImage;
      await _context.SaveChangesAsync();

      //return updated product
      return Ok(productToUpdate.ToProductDto());
    }
  }
}
