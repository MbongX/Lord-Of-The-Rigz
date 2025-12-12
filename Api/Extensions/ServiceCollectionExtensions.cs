using System;
using Amazon.Runtime;
using Amazon.S3;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Api.Services.Storage;

namespace Api.Extensions
{
  public static class ServiceCollectionExtensions
  {
    // Call: builder.Services.AddCloudflareR2(builder.Configuration.GetSection("CloudFlareR2"));
    public static IServiceCollection AddCloudflareR2(this IServiceCollection services, IConfigurationSection configSection)
    {
      if (configSection == null) throw new ArgumentNullException(nameof(configSection));

      var accountId = configSection["AccountId"];
      var accessKey = configSection["AccessKeyId"];
      var secretKey = configSection["SecretAccessKey"];
      var region = configSection["Region"] ?? "auto";

      if (string.IsNullOrWhiteSpace(accessKey) || string.IsNullOrWhiteSpace(secretKey))
      {
        throw new InvalidOperationException("CloudFlareR2 AccessKeyId and SecretAccessKey must be configured.");
      }

      if (string.IsNullOrWhiteSpace(accountId))
      {
        throw new InvalidOperationException("CloudFlareR2 AccountId must be configured.");
      }

      var credentials = new BasicAWSCredentials(accessKey, secretKey);

      services.AddSingleton<IAmazonS3>(sp =>
      {
        var s3Config = new AmazonS3Config
        {
          ServiceURL = $"https://{accountId}.r2.cloudflarestorage.com",
          ForcePathStyle = true,           // R2 expects path-style usage when using account endpoint
          AuthenticationRegion = region,   // Cloudflare recommends "auto"
          UseHttp = false
          // Keep other defaults so SDK signs requests correctly.
        };

        return new AmazonS3Client(credentials, s3Config);
      });

      services.AddScoped<CloudflareR2Services>();

      return services;
    }
  }
}