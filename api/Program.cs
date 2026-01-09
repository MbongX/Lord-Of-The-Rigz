using System.Text;
using Api.Data;
using Api.Options;
using Api.Services;
using Api.Services.Auth;
using Api.Services.Interfaces;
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


//using BunnyCDNStorage;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
/*
// Read environment variables (injected by App Service)
var tenantId = builder.Configuration["AzureAd:TenantId"];
var clientId = builder.Configuration["AzureAd:ClientId"];
var clientSecret = builder.Configuration["AzureAd:ClientSecret"];
var keyVaultUrl = builder.Configuration["KeyVault:Url"];
// Authenticate with Service Principal
//var credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
// Add Key Vault to configuration pipeline
//builder.Configuration.AddAzureKeyVault(new Uri(keyVaultUrl), credential);

// Register SecretClient for DI
//builder.Services.AddSingleton(sp => { return new SecretClient(new Uri(keyVaultUrl), credential); });


//var client = new SecretClient(new Uri(keyVaultUrl), credential);
*/

// Azure Key Vault Fix
// Initialize Key Vault FIRST (before using other configs)
try
{
  var tenantId = config["AzureAd:TenantId"];
  var clientId = config["AzureAd:ClientId"];
  var clientSecret = config["AzureAd:ClientSecret"];
  var keyVaultUrl = config["KeyVault:Url"];

  if (!string.IsNullOrEmpty(keyVaultUrl))
  {
    var credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
    builder.Configuration.AddAzureKeyVault(
        new Uri(keyVaultUrl),
        credential,
        new AzureKeyVaultConfigurationOptions()
    );

    builder.Services.AddSingleton(sp => new SecretClient(new Uri(keyVaultUrl), credential));
  }
}
catch (Exception ex)
{
  Console.WriteLine($"Key Vault initialization warning: {ex.Message}");
  // Continue without Key Vault if not available
}

// Add services to the container.

// Add CORS
builder.Services.AddCors(options =>
{
  options.AddPolicy("AllowReact", policy =>
  {
    policy.WithOrigins("0.0.0.0") // This is my react dev endpoint https://localhost:5173
      .AllowAnyHeader()
      .AllowAnyMethod();
  });
  options.AddPolicy("AllowAll",
    policy =>
    {
      policy.WithOrigins("http://localhost:5173")           
        .AllowAnyHeader()
        .AllowAnyMethod()
        .AllowCredentials();
    }
    );
});

//Authentication => JWTDefault

builder.Services.AddScoped<ITokenService, TokenService>();

var cfg = builder.Configuration;


var jwtKey = Environment.GetEnvironmentVariable("JWT_KEY") ?? cfg["Jwt:Key"];

var keyBytes = Encoding.UTF8.GetBytes(jwtKey);

if (string.IsNullOrEmpty(jwtKey))
{
  throw new Exception("JWT_KEY environment variable not set");
}

builder.Services.AddAuthentication(
  options =>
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
        ValidIssuer = cfg["Jwt:Issuer"],
        ValidateAudience = true,
        ValidAudience = cfg["Jwt:Audience"],
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(keyBytes),
        ValidateLifetime = true,
        ClockSkew = TimeSpan.FromSeconds(30)
      }; });

builder.Services.AddEndpointsApiExplorer();

/*
//Adding Auth0, for authorization, Authentification and access control
var auth0 = builder.Configuration.GetSection("Auth0");
var domain = auth0["Domain"];
var audience = auth0["Audience"];



//Authentication => Autho
builder.Services.AddAuthentication(options =>
{
  options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
  options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
  options.Authority = $"https://{domain}/";
  options.Audience = audience;
  options.TokenValidationParameters = new TokenValidationParameters
  {
    ValidateIssuer = true,
    ValidIssuer = $"https://{domain}/",
    ValidateAudience = true,
    ValidAudience = audience,
    NameClaimType = "sub"
  };
});
*/
builder.Services.AddAuthorization();

builder.Services.AddSwaggerGen(c => 
{
  c.SwaggerDoc("v1", new OpenApiInfo { Title = "Lord Of The Rigz Api", Version = "v1"});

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
});

builder.Services.AddControllers();
builder.Services.AddScoped<IAuth0Service, Auth0Service>();
builder.Services.AddScoped<PasswordServices>();

builder.Services.AddSignalR();
builder.Services.AddScoped<Api.Services.Interfaces.IUserService, Api.Services.User.UserService>();
builder.Services.AddScoped<IWalletService, WalletService>();
builder.Services.AddScoped<PasswordServices>();
builder.Services.AddScoped<ITokenService, Api.Services.Token.TokenService>();


//Adding BunnyNetStorage as a singleton service
builder.Services.AddSingleton<BunnyCDNStorage>(
  new BunnyCDNStorage(
    config["BunnyNetCDN:StorageZoneName"],
    config["BunnyNetCDN:StorageZonePassword"],
    config["BunnyNetCDN:MainReplicationRegion"]
  )
);

//CloudFlare R2 DI
//Bind R2Opotions from config + user-secrets
builder.Services.Configure<R2Options>(builder.Configuration.GetSection("CloudFlareR2"));
//Register R2 Storage Services
builder.Services.AddSingleton<ICloudflareR2Services, CloudflareR2Services>();

/*
// Register DbContext with SQL Server provider
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
*/
/*
builder.Configuration.AddAzureKeyVault(
  new Uri("https://xd-datavalut.vault.azure.net/"),
  new DefaultAzureCredential(),
  new AzureKeyVaultConfigurationOptions()
  );
*/
builder.Services.AddDbContext<ApplicationDBContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("SecondaryConnection"))
);



var app = builder.Build();

// Configure the HTTP request pipeline. 
if (app.Environment.IsDevelopment())
{
  //app.MapControllers()
  app.UseSwagger();
  app.UseSwaggerUI();
}
/*
app.MapGet("/api", (IConfiguration config) =>
{
  var connection = config["CloudMSQLServer"];
  return Results.Ok(connection);
});
*/

app.UseHttpsRedirection();
app.UseCors("AllowAll");
//Auth0
app.UseAuthentication();
app.UseAuthorization();

//SignalR
app.MapHub<Api.Services.WHub.WalletHub>("/hubs/wallet");

app.MapControllers();
app.Run("http://localhost:5059");