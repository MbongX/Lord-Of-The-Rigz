using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;

namespace Api.Services.Storage
{
  public class CloudflareR2Services
  {
    private readonly IAmazonS3 _s3;
    private readonly string _bucket;
    private readonly string? _accountId;
    private readonly string? _publicBucketUrl;

    public CloudflareR2Services(IAmazonS3 s3, IConfiguration config)
    {
      _s3 = s3 ?? throw new ArgumentNullException(nameof(s3));
      _bucket = config["CloudFlareR2:BucketName"] 
                ?? throw new InvalidOperationException("CloudFlareR2:BucketName is not configured.");
      _accountId = config["CloudFlareR2:AccountId"];
      _publicBucketUrl = config["CloudFlareR2:PublicBucketUrl"];
    }

    // Uploads an image and returns the object key (not a full URL).
    public async Task<string> UploadImageAsync(IFormFile image, CancellationToken cancellationToken = default)
    {
      if (image == null) throw new ArgumentNullException(nameof(image));
      var extension = Path.GetExtension(image.FileName);
      var key = $"images/{Guid.NewGuid()}{extension}";

      using var stream = image.OpenReadStream();

      var put = new PutObjectRequest
      {
        BucketName = _bucket,
        Key = key,
        InputStream = stream,
        ContentType = image.ContentType,
        AutoCloseStream = true
        // NOTE: Do not disable payload signing here. Let the client sign requests.
      };

      await _s3.PutObjectAsync(put, cancellationToken).ConfigureAwait(false);

      return key;
    }

    // Returns a public URL for the uploaded object. Uses configured PublicBucketUrl if provided,
    // otherwise builds the standard account-based R2 URL: https://{accountId}.r2.cloudflarestorage.com/{bucket}/{key}
    public string GetPublicUrl(string key)
    {
      if (string.IsNullOrWhiteSpace(key)) throw new ArgumentNullException(nameof(key));

      if (!string.IsNullOrWhiteSpace(_publicBucketUrl))
      {
        return $"{_publicBucketUrl.TrimEnd('/')}/{key}";
      }

      if (!string.IsNullOrWhiteSpace(_accountId))
      {
        return $"https://{_accountId}.r2.cloudflarestorage.com/{_bucket}/{key}";
      }

      // Fallback if account id isn't configured (less preferred)
      return $"https://r2.cloudflarestorage.com/{_bucket}/{key}";
    }
  }
}
