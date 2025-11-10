using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace api.Models
{
    public class Categories
    {
        public int CategoryID { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;

        //To establish to 1:* relationships with the Products entity
        public List<Products> Products { get; set; } = new List<Products>();
    }
}