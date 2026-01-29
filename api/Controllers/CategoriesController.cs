namespace Api.Controllers
{
  using System;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.Categories.Post;
  using Api.Mappers;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;

  [Route("api/categories")]
  [ApiController]
  public class CategoriesController : ControllerBase
  {
    private readonly ApplicationDBContext _context;
    public CategoriesController(ApplicationDBContext context)
    {
      _context = context;
    }

    //Get
    /// <summary>
    /// 
    /// </summary>
    /// <returns></returns>
    [HttpGet("all")]
    public async Task<IActionResult> GetAllProducts()
    {
      
      var catList = await _context.Categories.ToListAsync();
      var catListDto = catList.Select(c => c.ToCategoryDto());

      return Ok(catList);
    }
    /// <summary>
    /// 
    /// </summary>
    /// <param name="cid"></param>
    /// <returns></returns>
    //get by CatId
    [HttpGet("cid={cid}")]
    public async Task<IActionResult> GetCategoryById([FromRoute] int cid)
    {
      var categoryById = await _context.Categories
        .Where(c => c.CategoryID == cid)
        .ToListAsync();

      if (categoryById == null || categoryById.Count == 0)
      {
        return NotFound("No category found!");
      }
      else
      {
        return Ok(categoryById);
      }
    }

    //Post
    [HttpPost("create-category")]
    public async Task<IActionResult> CreateNewCategory([FromBody] CreateCategoriesDto createDto)
    {
      bool categoryExists = await _context.Categories
        .AnyAsync(c => c.CategoryName == createDto.CategoryName);

      if (categoryExists)
      {
        return Conflict(new 
        {
          message = "Category already exists."
        });
      }
      else
      
      try
      {
        var createCategoryModel = createDto.ToCreateCategoriesDto();

        createCategoryModel.CategoryName = createDto.CategoryName;
        createCategoryModel.Description = createDto.Description;

        await _context.Categories.AddAsync(createCategoryModel);
        await _context.SaveChangesAsync();

          return CreatedAtAction(nameof(GetCategoryById),
            new { cid = createCategoryModel.CategoryID },
            createCategoryModel.ToCategoryDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new 
        {
          messge ="Category creation failed : ", error = ex.Message, type = ex.GetType()
        });  
      }
      
    }
    //Put
    
    //Delete
    
    //Patch
  }
}