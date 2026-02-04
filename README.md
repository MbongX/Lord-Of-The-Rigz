# Lord Of The Rigz

## Project Purpose

The *Lord Of The Rigz* project aims to provide a self-service gaming parts kiosk designed for gamers, content creators, streamers, and IT professionals. This platform enables users to easily access and purchase gaming components, enhancing the overall gaming experience.

## Backend

### Technology Stack
- **.NET 9**
- **ASP.NET Core**

### Features
- RESTful API for client-server communication
- User authentication and authorization
- Database interactions to handle product management

### Setup Instructions
1. Clone the repository
2. Navigate to the project directory
3. Restore dependencies using the command:
   ```bash
   dotnet restore
   ```
4. Run the application with:
   ```bash
   dotnet run
   ```

## Frontend

### Technology Stack
- **React**
- **JavaScript** with **Vite**

### Features
- Responsive UI design for all devices
- Interactive components for enhanced user experience
- Integration with the backend API for dynamic data handling

### Setup Instructions
1. Clone the repository
2. Change to the client directory
3. Install dependencies with:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Database

### Technology Stack
- **Microsoft SQL Server**

### Database Setup
1. Ensure that Microsoft SQL Server is installed and running.
2. Create a new database for the project.
3. Run the migrations to set up the initial schema:
   ```bash
   dotnet ef database update
   ```

## Conclusion

The *Lord Of The Rigz* project encapsulates a modern approach to gaming parts procurement, ensuring ease of access and usability for its target audience.