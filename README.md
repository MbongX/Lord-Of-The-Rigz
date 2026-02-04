# Lord Of The Rigz

## .NET 9 SDK Specifications
This project is built with the .NET 9 SDK. Ensure you have the latest version installed for optimal performance and compatibility.

## Project Structure
``` 
/Lord-Of-The-Rigz
│
├── src
│   ├── ProjectName
│   │   ├── Controllers
│   │   ├── Models
│   │   ├── Services
│   │   ├── ...
│   └── ...
│
├── tests
│   ├── ProjectName.Tests
│   │   ├── UnitTests
│   │   ├── IntegrationTests
│   │   └── ...
│   └── ...
│
├── README.md
└── ...
```

## Installation Instructions
To get started with the project, follow these steps:
1. Clone the repository:
   ```bash
   git clone https://github.com/MbongX/Lord-Of-The-Rigz.git
   ```
2. Navigate into the project directory:
   ```bash
   cd Lord-Of-The-Rigz
   ```
3. Ensure the .NET SDK is installed by running:
   ```bash
   dotnet --version
   ```
4. Restore the project dependencies:
   ```bash
   dotnet restore
   ```

## Configuration Guide
To configure the application, modify the `appsettings.json` file located in the `src/ProjectName` directory. Adjust the settings according to your environment requirements such as connection strings and API keys.

## Running Instructions
To run the application, execute:
```bash
   dotnet run --project src/ProjectName/ProjectName.csproj
```

## Testing Details
To run the tests, execute the following command:
```bash
   dotnet test
```

## Contribution Guidelines
1. Fork the repository.
2. Create a new branch for your feature or bugfix:
   ```bash
   git checkout -b feature/MyNewFeature
   ```
3. Commit your changes:
   ```bash
   git commit -m "Add some feature"
   ```
4. Push to the branch:
   ```bash
   git push origin feature/MyNewFeature
   ```
5. Create a new Pull Request.

Thank you for contributing!