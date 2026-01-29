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

  /// <summary>
  /// Controller that exposes CRUD endpoints for product catalog management.
  /// </summary>
  /// <remarks>
  /// Routes are rooted at <c>api/products</c>. This controller uses <see cref="ApplicationDBContext"/>
  /// for persistence and <see cref="ICloudflareR2Services"/> for image storage operations.
  /// All endpoints return standard HTTP status codes and DTOs where applicable.
  /// </remarks>
  [Route("api/products")]
  [ApiController]
  public class ProductsController : ControllerBase
  {
    /// <summary>
    /// Database context used to query and persist product related entities.
    /// </summary>
    private readonly ApplicationDBContext _context;

    /// <summary>
    /// Cloud storage service used to upload and delete product images.
    /// </summary>
    private readonly ICloudflareR2Services _r2StorageServices;

    /// <summary>
    /// Initializes a new instance of <see cref="ProductsController"/>.
    /// </summary>
    /// <param name="context">The application database context. Required.</param>
    /// <param name="r2StorageServices">Cloud storage service for image operations. Required.</param>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="context"/> or <paramref name="r2StorageServices"/> is null.</exception>
    public ProductsController(ApplicationDBContext context, ICloudflareR2Services r2StorageServices)
    {
      _context = context ?? throw new ArgumentNullException(nameof(context));
      _r2StorageServices = r2StorageServices ?? throw new ArgumentNullException(nameof(r2StorageServices));
    }

    /// <summary>
    /// Retrieves all products from the catalog.
    /// </summary>
    /// <returns>200 OK with a list of product entities.</returns>
    /// <response code="200">Returns the list of products.</response>
    [HttpGet("all")]
    public async Task<IActionResult> GetAllProducts()
    {
      var productList = await _context.Products.ToListAsync();
      var listDto = productList.Select(s => s.ToProductDto()); // Mapping placeholder
      return Ok(productList);
    }

    /// <summary>
    /// Retrieves a single product by its identifier.
    /// </summary>
    /// <param name="product_id">The product identifier from the route.</param>
    /// <returns>200 OK with the product when found; 404 NotFound when missing.</returns>
    /// <response code="200">Product found and returned.</response>
    /// <response code="404">No product exists with the provided id.</response>
    [HttpGet("pid={product_id}")]
    public async Task<IActionResult> GetProductByID([FromRoute] int product_id)
    {
      var product = await _context.Products.FindAsync(product_id);
      if (product == null) return NotFound();
      return Ok(product);
    }

    /// <summary>
    /// Retrieves products that belong to a specific category.
    /// </summary>
    /// <param name="catId">Category identifier from the route.</param>
    /// <returns>200 OK with matching products; 404 NotFound when none exist.</returns>
    /// <response code="200">Products for the category returned.</response>
    /// <response code="404">No products found for the category.</response>
    [HttpGet("cid={catId}")]
    public async Task<IActionResult> GetProductsByCategoryID([FromRoute] int catId)
    {
      var productsByCategory = await _context.Products
        .Where(p => p.CategoryID == catId)
        .ToListAsync();

      if (productsByCategory == null || productsByCategory.Count == 0)
      {
        return NotFound($"No products found for Category ID : {catId}");
      }
      return Ok(productsByCategory);
    }

    /// <summary>
    /// Retrieves products supplied by a specific supplier.
    /// </summary>
    /// <param name="supplierID">Supplier identifier from the route.</param>
    /// <returns>200 OK with matching products; 404 NotFound when none exist.</returns>
    /// <response code="200">Products for the supplier returned.</response>
    /// <response code="404">No products found for the supplier.</response>
    [HttpGet("sid={supplierID}")]
    public async Task<IActionResult> GetProductsBySupplierID([FromRoute] int supplierID)
    {
      var productsBySupplier = await _context.Products
        .Where(ps => ps.SupplierID == supplierID)
        .ToListAsync();

      if (productsBySupplier == null || productsBySupplier.Count == 0)
      {
        return NotFound($"No Products found under Supplier : {supplierID}!");
      }
      return Ok(productsBySupplier);
    }

    /// <summary>
    /// Registers a new product and uploads its image to cloud storage.
    /// </summary>
    /// <param name="productDto">Product registration payload bound from form data.</param>
    /// <param name="productImage">Image file uploaded as multipart/form-data.</param>
    /// <returns>
    /// 201 Created with the created product DTO and Location header on success;
    /// 400 BadRequest or 409 Conflict for validation errors; 500 on server error.
    /// </returns>
    /// <response code="201">Product created successfully.</response>
    /// <response code="400">Invalid input or missing image.</response>
    /// <response code="409">Conflict such as duplicate product or invalid numeric fields.</response>
    /// <response code="500">Image upload or persistence failure.</response>
    /// <remarks>
    /// Validates uniqueness, category and supplier existence, numeric fields, and image MIME type.
    /// The uploaded image is stored via <see cref="ICloudflareR2Services.UploadAsync"/> and the returned URL
    /// is persisted on the product entity.
    /// </remarks>
    [HttpPost("register")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> RegisterProduct([FromForm] ProductRegistrationDto productDto, IFormFile productImage)
    {
      bool productExists = await _context.Products
        .AnyAsync(p => p.ProductName == productDto.ProductName);
      bool categoryIdExists = await _context.Categories
        .AnyAsync(c => c.CategoryID == productDto.CategoryID);
      bool supplierIdExists = await _context.Suppliers
        .AnyAsync(s => s.SupplierID == productDto.SupplierID);

      if (productExists)
      {
        return Conflict(new
        {
          message = "Product already exists. Please insert a new product into the catalogue/inventory."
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
      if (productDto.StockQuantity <= 0)
      {
        return Conflict(new { message = "Product stock quantity cannot be null or 0." });
      }
      else if (productDto.Price <= 0)
      {
        return Conflict(new { message = "Product Price cannot be null or 0." });
      }
      else if (productDto.SupplierID is null or 0)
      {
        return Conflict(new { message = "Product Supplier ID cannot be null or empty." });
      }
      else if (productDto.CategoryID is null or 0)
      {
        return Conflict(new { message = "Product Category ID cannot be null or empty." });
      }
      else if (productImage == null || productImage.Length == 0)
      {
        return BadRequest("Product image file is required!");
      }
      else if (!productImage.ContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase))
      {
        return BadRequest("Only image uploads are allowed!");
      }

      try
      {
        await using var stream = productImage.OpenReadStream();
        var safeFileName = Path.GetFileName(productImage.FileName);
        var objectKey = $"products/{Guid.NewGuid()}_{safeFileName}";

        var imageUrl = await _r2StorageServices.UploadAsync(
          stream,
          productImage.ContentType,
          objectKey
        );

        var productRegistrationModel = productDto.ToProductRegistrationDto();
        productRegistrationModel.ProductImage = imageUrl;
        productRegistrationModel.CreatedDateTime = DateTime.Now;

        await _context.Products.AddAsync(productRegistrationModel);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetProductByID),
          new { product_id = productRegistrationModel.ProductID },
          productRegistrationModel.ToProductDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Image upload failed.", error = ex.Message });
      }
    }

    /// <summary>
    /// Updates an existing product by id using the provided update DTO.
    /// </summary>
    /// <param name="productId">Product identifier from the route.</param>
    /// <param name="updateDto">Update payload bound from the request body.</param>
    /// <returns>200 OK with updated product DTO; 400/404/409 for validation or not found.</returns>
    /// <response code="200">Product updated successfully.</response>
    /// <response code="400">Invalid supplier or category provided.</response>
    /// <response code="404">Product not found.</response>
    /// <response code="409">Validation conflict such as mismatched product name or invalid numeric values.</response>
    [HttpPut("productId={productId}")]
    public async Task<IActionResult> UpdateProductByID([FromRoute] int productId, [FromBody] ProductUpdateDto updateDto)
    {
      var product = await _context.Products.FirstOrDefaultAsync(x => x.ProductID == productId);
      var categories = await _context.Categories.FirstOrDefaultAsync(c => c.CategoryID == updateDto.CategoryID);
      var suppliers = await _context.Suppliers.FirstOrDefaultAsync(s => s.SupplierID == updateDto.SupplierID);

      if (product == null) return NotFound();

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
      else if (updateDto.CategoryID != updateDto.CategoryID)
      {
        return Conflict(new { message = "Invalid category ID provided!" });
      }

      product.CategoryID = (int)updateDto.CategoryID;
      product.SupplierID = (int)updateDto.SupplierID;
      product.ProductName = updateDto.ProductName;
      product.ProductDescription = updateDto.ProductDescription;
      product.Price = updateDto.Price;
      product.DiscountPercentage = updateDto.DiscountPercentage;
      product.StockQuantity = updateDto.StockQuantity;
      product.IsActive = updateDto.IsActive;

      await _context.SaveChangesAsync();

      return Ok(product.ToProductDto());
    }

    /// <summary>
    /// Deletes a product by its identifier.
    /// </summary>
    /// <param name="product_id">The product identifier from the route.</param>
    /// <returns>200 OK on successful deletion; 404 NotFound when product does not exist.</returns>
    /// <response code="200">Product removed successfully.</response>
    /// <response code="404">Product not found.</response>
    [HttpDelete("pid={product_id}")]
    public async Task<IActionResult> DeleteProductByID([FromRoute] int product_id)
    {
      var productToDelte = await _context.Products.FirstOrDefaultAsync(x => x.ProductID == product_id);
      if (productToDelte == null) return NotFound();

      _context.Products.Remove(productToDelte);
      await _context.SaveChangesAsync();

      return Ok("Product removed successfully");
    }

    /// <summary>
    /// Updates the image for an existing product. Old image is deleted from storage when present.
    /// </summary>
    /// <param name="imageUpdateDto">Payload containing the product id to update.</param>
    /// <param name="productImage">New image file uploaded as multipart/form-data.</param>
    /// <returns>200 OK with updated product DTO; 400 BadRequest for validation errors.</returns>
    /// <response code="200">Product image updated and product returned.</response>
    /// <response code="400">Invalid product id or invalid/missing image file.</response>
    /// <remarks>
    /// The method extracts the object key from the existing image URL using
    /// <see cref="ICloudflareR2Services.ExtractObjectKeyFromUrl"/> and deletes it via <see cref="ICloudflareR2Services.DeleteAsynce"/>.
    /// The new image is uploaded and the product entity is updated with the returned CDN URL.
    /// </remarks>
    [HttpPatch("productImage")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UpdateProductImage([FromForm] ProductImageUpdateDto imageUpdateDto, IFormFile productImage)
    {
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

      var productToUpdate = await _context.Products.FirstOrDefaultAsync(p => p.ProductID == imageUpdateDto.ProductId);

      if (!string.IsNullOrWhiteSpace(productToUpdate.ProductImage))
      {
        var oldObjectKey = _r2StorageServices.ExtractObjectKeyFromUrl(productToUpdate.ProductImage);
        if (!string.IsNullOrWhiteSpace(oldObjectKey))
        {
          await _r2StorageServices.DeleteAsynce(oldObjectKey);
        }
      }

      await using var stream = productImage.OpenReadStream();
      var safeFileName = Path.GetFileName(productImage.FileName);
      var objectKey = $"products/{Guid.NewGuid()}_{safeFileName}";

      var imageUrl = await _r2StorageServices.UploadAsync(
        stream,
        productImage.ContentType,
        objectKey
      );

      var productImageToUpdate = imageUpdateDto.ToProductImageUpdateDto();
      productImageToUpdate.ProductImage = imageUrl;

      productToUpdate.ProductImage = productImageToUpdate.ProductImage;
      await _context.SaveChangesAsync();

      return Ok(productToUpdate.ToProductDto());
    }
  }
}
