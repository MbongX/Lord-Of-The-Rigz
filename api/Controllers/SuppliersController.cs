namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Microsoft.AspNetCore.Mvc;

  [Route("api/suppliers")]
  [ApiController]
  public class SuppliersController : ControllerBase
  {
    private readonly ApplicationDBContext _context;
    public SuppliersController(ApplicationDBContext context)
    {
      _context = context;
    }

    //Retrieve all suppliers currently defined in the system
    [HttpGet("all")]
    public IActionResult GetAllUsers()
    {
      var supplierList = _context.Suppliers.ToList();
      
      return Ok(supplierList);
    }

    [HttpGet("sid={supplier_id}")]
    public IActionResult GetSupplierbyID([FromRoute] int supplier_id)
    {
      var supplier = _context.Suppliers.Find(supplier_id);

      if (supplier == null)
      {
        return NotFound();
      }
      else
      {
        return Ok(supplier);
      }
    }
  }
}