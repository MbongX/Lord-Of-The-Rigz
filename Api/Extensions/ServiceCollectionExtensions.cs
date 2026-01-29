using Amazon.Runtime;
using Amazon.S3;
using Api.Services.Storage;

namespace Api.Extensions
{
  /// <summary>
  /// Extension methods for registering Cloudflare R2 (S3-compatible) services into the DI container.
  /// </summary>
  /// <remarks>
  /// Call <see cref="AddCloudflareR2(IServiceCollection, IConfigurationSection)"/> from Program.cs
  /// to register an <see cref="IAmazonS3"/> client configured for Cloudflare R2 and the
  /// <see cref="CloudflareR2Services"/> wrapper used by the application.
  /// </remarks>
  public static class ServiceCollectionExtensions
  {
    /// <summary>
    /// Registers Cloudflare R2 related services.
    /// </summary>
    /// <param name="services">The service collection to add registrations to.</param>
    /// <param name="configSection">
    /// Configuration section containing Cloudflare R2 settings:
    /// <c>AccountId</c>, <c>AccessKeyId</c>, <c>SecretAccessKey</c>, and optional <c>Region</c>.
    /// </param>
    /// <returns>The original <see cref="IServiceCollection"/> for chaining.</returns>
    /// <exception cref="ArgumentNullException">Thrown when <paramref name="configSection"/> is null.</exception>
    /// <exception cref="InvalidOperationException">
    /// Thrown when required configuration values (<c>AccountId</c>, <c>AccessKeyId</c>, or <c>SecretAccessKey</c>)
    /// are missing or empty.
    /// </exception>
    /// <remarks>
    /// The method:
    /// - Validates required configuration values.
    /// - Creates AWS SDK credentials using <see cref="BasicAWSCredentials"/>.
    /// - Registers a singleton <see cref="IAmazonS3"/> client configured to use the Cloudflare R2 account endpoint.
    /// - Registers <see cref="CloudflareR2Services"/> as scoped.
    ///
    /// The returned <see cref="IAmazonS3"/> client uses path-style addressing and the account endpoint:
    /// <c>https://{AccountId}.r2.cloudflarestorage.com</c>.
    /// </remarks>
    /// <example>
    /// <code>
    /// // Program.cs (minimal hosting)
    /// builder.Services.AddCloudflareR2(builder.Configuration.GetSection("CloudFlareR2"));
    /// </code>
    /// </example>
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
