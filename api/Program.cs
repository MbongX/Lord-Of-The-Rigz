using Microsoft.EntityFrameworkCore;
using Api.Data;
using Api.Services;
using Azure.Identity;
using Azure.Extensions.AspNetCore.Configuration.Secrets;
using BunnyCDN.Net.Storage;
//using BunnyCDNStorage;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddControllers();
builder.Services.AddScoped<PasswordServices>();
//Adding BunnyNetStorage as a singleton service
builder.Services.AddSingleton<BunnyCDNStorage>(
  new BunnyCDNStorage(
    config["BunnyNetCDN:StorageZoneName"],
    config["BunnyNetCDN:StorageZonePassword"],
    config["BunnyNetCDN:MainReplicationRegion"]
  )
);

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
app.MapControllers();
app.Run(); 