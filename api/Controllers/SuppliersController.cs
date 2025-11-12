using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using api.Data;
using Microsoft.AspNetCore.Mvc;

namespace api.Controllers
{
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
            var SupplierList = _context.Suppliers.ToList();

            return Ok(SupplierList);
        }

        [HttpGet("sid={supplier_id}")]
        public IActionResult GetSupplierbyID([FromRoute] int supplier_id)
        {
            var Supplier = _context.Suppliers.Find(supplier_id);

            if (Supplier == null)
            {
                return NotFound();
            }
            else
            {
                return Ok(Supplier);
            }
        }

    }
}