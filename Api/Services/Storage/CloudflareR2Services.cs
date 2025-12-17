using Amazon.S3;
using Amazon.S3.Model;
using Microsoft.Extensions.Options;
using Api.Options;
using Api.Services.Storage.Interfaces;

namespace Api.Services.Storage
{
  public class CloudflareR2Services:ICloudflareR2Services
  {
    private readonly IAmazonS3 _s3;
    private readonly R2Options _options;
    private readonly string _bucket;
    private readonly string? _accountId;
    private readonly string? _publicBucketUrl;

    public CloudflareR2Services(IOptions<R2Options> options)
    {
      // Extract the actual R2Options object
      _options = options.Value;

      var config = new AmazonS3Config
      {
        ServiceURL = _options.ServiceUrl,
        ForcePathStyle = true,
        //SignatureVersion = "v4" or use AWSConfigS3.UseSignatureVersion4 = true ->
        //At the top of your R2StorageService.cs file, or in a static constructor
        // Modern AWS SDK defaults to SigV4, so no need to set it explicitly
        // AWSConfigsS3.UseSignatureVersion4 = true;  // Optional, but already default
      };

      _s3 = new AmazonS3Client(
        _options.AccessKeyId,
        _options.SecretAccessKey,
        config
      );
    }

    public async Task<string> UploadAsync(Stream stream, string contentType, string fileName, CancellationToken ct = default)
    {
      var objectKey = fileName;

      var request = new PutObjectRequest
      {
        BucketName = _options.BucketName,
        Key = objectKey,
        InputStream = stream,
        ContentType = contentType,
        DisablePayloadSigning = true
      };

      var response = await _s3.PutObjectAsync(request, ct);
      //this return an intern url
      //var url = $"{_options.ServiceUrl}/{_options.BucketName}/{objectKey}";

      //the below will return a public R2 URL instead of Internal S3 endpoint
      var publicUrl = $"https://pub-{_options.PublicHash}.r2.dev/{objectKey}";
      return publicUrl;
    }

    public async Task DeleteAsynce(string inputKey, CancellationToken ct = default)
    {
      var request = new DeleteObjectRequest
      {
        BucketName = _options.BucketName,
        Key = inputKey
      };

      await _s3.DeleteObjectAsync(request, ct);
    }

    //Patch helper method for getting ObjectKey from Url
    public string? ExtractObjectKeyFromUrl(string imageUrl)
    {
      if (string.IsNullOrWhiteSpace(imageUrl))
      {
        return null;
      }

      try
      {
        var uri = new Uri(imageUrl);
        var path = uri.AbsolutePath.TrimStart('/');
        // path is "<bucket>/products/abc.jpg"
        // Remove "<bucket>/" to get "products/abc.jpg"
        var bucketPrefix = _options.BucketName + "/";
        if (path.StartsWith(bucketPrefix, StringComparison.OrdinalIgnoreCase))
          return path.Substring(bucketPrefix.Length);

        return path; // fallback
      }
      catch
      {
        return null;
      }
    }
  }
}
