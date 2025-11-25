


namespace Api.Models
{
  using System;
  using System.Collections.Generic;
  using System.ComponentModel.DataAnnotations;
  using System.Linq;
  using System.Threading.Tasks;
    
  public class Permissions
  {
    [Key]
    public int PermissionID { get; set; }
    [Required]
    public string PermissionName { get; set; } = string.Empty;
    [Required]
    [StringLength(255, MinimumLength = 10)]
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedDateTime { get; set; } = DateTime.Now;
    public DateTime UpdatedDateTime { get; set; }
    //Naviation Properties
    public List<Roles> Roles { get; set; } = new List<Roles>();
  }
}