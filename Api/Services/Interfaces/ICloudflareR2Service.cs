namespace Api.Services.Storage.Interfaces
{
  using System.Threading;

  public interface ICloudflareR2Services
  {
    Task<string> UploadAsync(Stream stream, string contentType, string fileName, CancellationToken ct = default);
    Task DeleteAsynce(string inputKey, CancellationToken ct = default);
    string? ExtractObjectKeyFromUrl(string imageUrl);
  }
}

