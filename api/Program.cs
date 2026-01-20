using System.Text;
using Api.Data;
using Api.Options;
using Api.Services;
using Api.Services.Auth;
using Api.Services.Interfaces;
using Api.Services.Order;
using Api.Services.Storage;
using Api.Services.Storage.Interfaces;
using Api.Services.Token;
using Api.Services.Wallet;
using Azure.Extensions.AspNetCore.Configuration.Secrets;
using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using BunnyCDN.Net.Storage;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;

// --- Key Vault (initialize early) ---
try
{
  var tenantId = config["AzureAd:TenantId"];
  var clientId = config["AzureAd:ClientId"];
  var clientSecret = config["AzureAd:ClientSecret"];
  var keyVaultUrl = config["KeyVault:Url"];

  if (!string.IsNullOrWhiteSpace(keyVaultUrl))
  {
    if (string.IsNullOrWhiteSpace(tenantId) ||
        string.IsNullOrWhiteSpace(clientId) ||
        string.IsNullOrWhiteSpace(clientSecret))
    {
      // Prefer logging; keep startup resilient for local dev
      Console.WriteLine("Key Vault credentials missing; skipping Key Vault configuration.");
    }
    else
    {
      var credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
      builder.Configuration.AddAzureKeyVault(new Uri(keyVaultUrl), credential, new AzureKeyVaultConfigurationOptions());
      builder.Services.AddSingleton(sp => new SecretClient(new Uri(keyVaultUrl), credential));
    }
  }
}
catch (Exception ex)
{
  // Replace with structured logging in production
  Console.WriteLine($"Key Vault initialization warning: {ex.Message}");
}

// --- CORS (use explicit origins from config) ---
var allowedOrigins = config.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? new[] { "https://localhost:5173" };
builder.Services.AddCors(options =>
{
  options.AddPolicy("AllowFrontend", policy =>
  {
    policy.WithOrigins(allowedOrigins)
          .AllowAnyHeader()
          .AllowAnyMethod()
          .AllowCredentials();
  });
});

// --- DI registrations ---
builder.Services.AddScoped<ITokenService, TokenService>();          // single registration
builder.Services.AddScoped<IAuth0Service, Auth0Service>();
builder.Services.AddScoped<PasswordServices>();
builder.Services.AddScoped<Api.Services.Interfaces.IUserService, Api.Services.User.UserService>();
builder.Services.AddScoped<IWalletService, WalletService>();
builder.Services.AddScoped<ICheckoutService, CheckoutService>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddScoped<IReportService, ReportService>();

// BunnyCDN (Note : singleton is fine if thread-safe)
builder.Services.AddSingleton(new BunnyCDNStorage(
    config["BunnyNetCDN:StorageZoneName"],
    config["BunnyNetCDN:StorageZonePassword"],
    config["BunnyNetCDN:MainReplicationRegion"]
));

// Cloudflare R2 options and service
builder.Services.Configure<R2Options>(config.GetSection("CloudFlareR2"));
// Prefer Scoped unless CloudflareR2Services is explicitly thread-safe
builder.Services.AddScoped<ICloudflareR2Services, CloudflareR2Services>();

// --- Authentication / JWT ---
var jwtKey = Environment.GetEnvironmentVariable("JWT_KEY") ?? config["Jwt:Key"];
if (string.IsNullOrWhiteSpace(jwtKey))
{
  throw new InvalidOperationException("JWT_KEY environment variable or Jwt:Key configuration must be set.");
}
var keyBytes = Encoding.UTF8.GetBytes(jwtKey);

builder.Services.AddAuthentication(options =>
{
  options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
  options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
  options.RequireHttpsMetadata = true;
  options.SaveToken = true;
  options.TokenValidationParameters = new TokenValidationParameters
  {
    ValidateIssuer = true,
    ValidIssuer = config["Jwt:Issuer"],
    ValidateAudience = true,
    ValidAudience = config["Jwt:Audience"],
    ValidateIssuerSigningKey = true,
    IssuerSigningKey = new SymmetricSecurityKey(keyBytes),
    ValidateLifetime = true,
    ClockSkew = TimeSpan.FromSeconds(30)
  };
});

builder.Services.AddAuthorization();
builder.Services.AddControllers();
builder.Services.AddSignalR();

// --- DbContext (clear error if missing) ---
var conn = builder.Configuration.GetConnectionString("SecondaryConnection");
if (string.IsNullOrWhiteSpace(conn))
  throw new InvalidOperationException("Connection string 'SecondaryConnection' not found.");
builder.Services.AddDbContext<ApplicationDBContext>(opts => opts.UseSqlServer(conn));

// --- Swagger with XML comments ---
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
  c.SwaggerDoc("v1", new OpenApiInfo { Title = "Lord Of The Rigz Api", Version = "v1" });
  c.AddSecurityDefinition("bearerAuth", new OpenApiSecurityScheme
  {
    Type = SecuritySchemeType.Http,
    Scheme = "bearer",
    BearerFormat = "JWT",
    In = ParameterLocation.Header,
    Description = "Enter: Bearer <JWT token>"
  });
  c.AddSecurityRequirement(new OpenApiSecurityRequirement {
        {
            new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "bearerAuth"} },
            new string[] { }
        }
    });

  // Include XML comments (ensure <GenerateDocumentationFile>true</GenerateDocumentationFile> in csproj)
  var xmlFile = $"{System.Reflection.Assembly.GetExecutingAssembly().GetName().Name}.xml";
  var xmlPath = Path.Combine(AppContext.BaseDirectory, xmlFile);
  if (File.Exists(xmlPath)) c.IncludeXmlComments(xmlPath);
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
  app.UseSwagger();
  app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();

app.MapHub<Api.Services.WHub.WalletHub>("/hubs/wallet");
app.MapControllers();

app.Run("http://localhost:5059");
