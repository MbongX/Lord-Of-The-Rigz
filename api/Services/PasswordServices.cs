namespace Api.Services
{
  using BCrypt.Net;
  /// <summary>
  /// 
  /// </summary>
  public class PasswordServices
  {
    private readonly int _workFactor = 13; //cost factor for bcrypt hashing
    public string HashPassword(string password)
    {
      var hash = BCrypt.HashPassword(password, _workFactor);
      //Console.WriteLine($"Generated Hash: {hash}");
      //Console.WriteLine($"PasswordHash Length: {hash.Length}");
      return BCrypt.HashPassword(password, _workFactor);        
    }
    /// <summary>
    /// 
    /// </summary>
    /// <param name="password"></param>
    /// <param name="hashedPassword"></param>
    /// <returns></returns>
    public bool verifyPassword(string password, string hashedPassword)
    {
      return BCrypt.Verify(password, hashedPassword);        
    }
  }
}