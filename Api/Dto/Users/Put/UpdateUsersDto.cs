namespace Api.Dto.Users.Put
{
  using System.ComponentModel.DataAnnotations;
  public class UpdateUsersDto
  {
    public int UserID { get; set; }
    [Required]
    [StringLength(60, MinimumLength = 2)]
    public string Firstname { get; set; } = string.Empty;
    [StringLength(60, MinimumLength = 2)]
    public string? Middlename { get; set; } = string.Empty;
    [Required]
    [StringLength(60, MinimumLength = 2)]
    public string Lastname { get; set; } = string.Empty;
    [Required]
    [StringLength(13)]
    public string IDNumber { get; set; } = string.Empty;
    [Required]
    [StringLength(20, MinimumLength = 5)]
    public string PassportNumber { get; set; } = string.Empty;
    [Required]
    public DateOnly DOB { get; set; }
    [Required]
    [EmailAddress]
    public string EmailAddress { get; set; } = string.Empty;
    [Required]
    [StringLength(20, MinimumLength = 4)]
    public string EthnicGroup { get; set; } = string.Empty;
    [Required]
    [StringLength(6, MinimumLength = 4)]
    public string Gender { get; set; } = string.Empty;
    [Required]
    [Phone]
    [StringLength(10)]
    public string ContactNumber { get; set; } = string.Empty;
    [Required]
    [StringLength(20,MinimumLength = 8)]
    public string Username { get; set; } = string.Empty;
    [Required]
    [StringLength(60)]
    public string Password { get; set; } = string.Empty;
    [Required]
    public string AccountStatus { get; set; } = "Pending Verification";  
    //public DateTime LastUpdatedDateTime { get; set; } = DateTime.Now;
  }
}
