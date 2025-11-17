//Template to use for connection Strings
"Data Source={PCNAME}\\SQLEXPRESS;Initial Catalog={DATABASENAME};Integrated Security=True;Connect Timeout=30;Encrypt=False;TrustServerCertificate=False;ApplicationIntent=ReadWrite;MultiSubnetFailover=False";
//Desktop is the Owner.. or the desktop name in my case the domain "domain/UserName"

For the default MSSQLSERVER instance, you can use:

Data Source=. (a dot represents the local machine with the default instance)

Or Data Source=localhost

Or Data Source=Owner (your machine name)

##How do i restore or install the required packages on a different machine ?

To install packages from a .NET Core project's .csproj file on a new computer, simply run the dotnet restore command in the project directory. 

**Basic Steps**
Navigate to your project directory (where the .csproj file is located) and run:
-$ dotnet restore

The command will download all packages to a local NuGet cache and ensure all dependencies are compatible.

##__

**Automatic Restore**
For .NET Core 2.0 and later, you don't always need to explicitly run dotnet restore because it's automatically triggered by dotnet build and dotnet run commands. However, running it explicitly can be useful for verifying package restoration before building.​

**Alternative Commands**
You can also use MSBuild to restore packages (requires MSBuild 15.1+ or Visual Studio 2017+):
-$ msbuild -t:restore

**Additional Options**
If you need to restore for a specific runtime or use custom package sources, you can add parameters:

-$ dotnet restore -r <RUNTIME_IDENTIFIER>
-$ dotnet restore -s c:\packages\mypackages
-$ dotnet restore --verbosity detailed

The packages will be restored to the default NuGet cache location on your new machine, and your project will be ready to build .