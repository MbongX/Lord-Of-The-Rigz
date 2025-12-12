namespace Api.Services.Storage
{
  using Amazon.S3;
  using Amazon.S3.Model;

  public class CloudflareR2Services
  {
    private readonly IAmazonS3 _s3;
    private readonly string _bucket;
    private readonly string _accountId;

    public CloudflareR2Services(IAmazonS3 s3, IConfiguration config)
    {
      _s3 = s3;
      _bucket = config["CloudflareR2:BucketName"];
    }
    //uploading to bucket
    public async Task<string> UploadImageAsync(IFormFile image)
    {
      var extension = Path.GetExtension(image.FileName);
      var key = $"images/{Guid.NewGuid()}{extension}";

      using var stream = image.OpenReadStream();

      var put = new PutObjectRequest
      {
        BucketName = _bucket,
        Key = key,
        InputStream = stream,
        ContentType = image.ContentType,
        AutoCloseStream = true,
        DisablePayloadSigning = true
      };

      await _s3.PutObjectAsync(put);

      return key;
    }

    //Obtain the public url
    public string GetPublicUrl(string key)
    {
      return $"https://{_accountId}..r2.cloudflarestorage.com/{_bucket}/{key}";
    }
  }
}
