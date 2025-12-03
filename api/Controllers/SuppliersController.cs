namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  using api.Dto.Suppliers.Post;
  using Api.Data;
  using Api.Dto.Suppliers.Put;
  using Api.Mappers;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;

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
    public async Task<IActionResult> GetAllSuppliers()
    {
      var supplierList = await _context.Suppliers.ToListAsync();
      var suppliersDto = supplierList.Select(s => s.ToSupplierDto()); //Need to implement a mapper
      return Ok(supplierList);
    }

    [HttpGet("sid={supplier_id}")]
    public async Task<IActionResult> GetSupplierbyID([FromRoute] int supplier_id)
    {
      var supplier = await _context.Suppliers.FindAsync(supplier_id);

      if (supplier == null)
      {
        return NotFound();
      }
      else
      {
        return Ok(supplier);
      }
    }
    //Post Endpoint -> Registration of Suppliers
    [HttpPost("register")]

    public async Task<IActionResult> RegisterSupplier([FromBody] SuppliersRegistrationDto suppliersRegistration)
    {
      // First check if the Supplier is not registered by checking the following :
      // 1. Supplier Name
      bool supplierNameExists = await _context.Suppliers
        .AnyAsync(s => s.SupplierName == suppliersRegistration.SupplierName);

      if (supplierNameExists)
      {
        return Conflict(new { message = $"Suppplier already exists, cannot register Supplier : {suppliersRegistration.SupplierName}" });
      }

      //else let's proceed with the registration
      var supplierRegistrationModel = suppliersRegistration.ToSuppliersRegistrationDto();
      await _context.AddAsync(supplierRegistrationModel);
      await _context.SaveChangesAsync();

      return CreatedAtAction(nameof(GetSupplierbyID),
        new { supplier_id = supplierRegistrationModel.SupplierID }, supplierRegistrationModel.ToSupplierDto());
    }

    // Put Endpoints -> Update Existing Supplier
    [HttpPut("sid={supplierId}")]
    public async Task<IActionResult> UpdateSupplierByID([FromRoute] int supplierId,
      [FromBody] UpdateSupplierDto updateSupplierDto)
    {
      //first find the user to update if exists
      var supplierUpdate = await _context.Suppliers.FirstOrDefaultAsync(su => su.SupplierID == supplierId);
      //is the supplier of that ID found ??
      if (supplierUpdate == null)
      {
        return NotFound($"Supplier ID : {supplierId} Not Found!");
      }
      //else if found let's update the supplier
      supplierUpdate.SupplierID = updateSupplierDto.SupplierID;
      supplierUpdate.SupplierName = updateSupplierDto.SupplierName;
      supplierUpdate.ContactPerson = updateSupplierDto.ContactPerson;
      supplierUpdate.Phone = updateSupplierDto.Phone;
      supplierUpdate.Email = updateSupplierDto.Email;
      supplierUpdate.Address = updateSupplierDto.Address;

      await _context.SaveChangesAsync();
      return Ok(supplierUpdate.ToSupplierDto());
    }

    // Delete Endpoint
    [HttpDelete("sid={supplierId}")]
    public async Task<IActionResult> RemoveSupplierByID([FromRoute] int supplierId)
    {
      //First check if supplier Exixst before deleting
      var supplierToDelete = await _context.Suppliers.FirstOrDefaultAsync(sd => sd.SupplierID == supplierId);

      if (supplierToDelete == null)
      {
        return NotFound($"Requested Supplier Id : {supplierId} for removal was not found!");
      }

      _context.Suppliers.Remove(supplierToDelete);
      await _context.SaveChangesAsync();

      return NoContent();
    }
  }
}