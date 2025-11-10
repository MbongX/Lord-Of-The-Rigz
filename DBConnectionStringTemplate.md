//Template to use for connection Strings
"Data Source={PCNAME}\\SQLEXPRESS;Initial Catalog={DATABASENAME};Integrated Security=True;Connect Timeout=30;Encrypt=False;TrustServerCertificate=False;ApplicationIntent=ReadWrite;MultiSubnetFailover=False";
//Desktop is the Owner.. or the desktop name in my case the domain "domain/UserName"

For the default MSSQLSERVER instance, you can use:

Data Source=. (a dot represents the local machine with the default instance)

Or Data Source=localhost

Or Data Source=Owner (your machine name)