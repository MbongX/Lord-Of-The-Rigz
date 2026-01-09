namespace Api.Dto.Users
{
  public class UserSummaryDto
  {
    public int UserID { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Firstname { get; set; } = string.Empty;
    public string? Middlename { get; set; } = string.Empty;
    public string Lastname { get; set; } = string.Empty;
    public string EmailAddress { get; set; } = string.Empty;
  }
}