namespace Api.Dto.Permissions.Put
{
    public class UpdatePermissionsDto
    {
      public int PermissionID { get; set; }
      public string PermissionName { get; set; } = string.Empty;
      public string Description { get; set; } = string.Empty;
      public DateTime UpdatedDateTime { get; set; } = DateTime.Now;
    }
}
