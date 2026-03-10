# Quick Start Guide - Curtain SaaS

This guide helps you get the Curtain SaaS application running in under 10 minutes.

## Prerequisites Check

Before starting, ensure you have:

```bash
# Check .NET SDK version (need 7.0 or later)
dotnet --version

# Check Node.js version (need 18.0 or later)
node --version

# Check Docker version
docker --version
docker-compose --version
```

If any tool is missing, install from:
- **.NET SDK**: https://dotnet.microsoft.com/download
- **Node.js**: https://nodejs.org/
- **Docker Desktop**: https://www.docker.com/products/docker-desktop

## Step 1: Start Infrastructure (2 minutes)

```bash
# Navigate to project root
cd /path/to/curtain-saas

# Start PostgreSQL, Redis, and MinIO
docker-compose up -d

# Verify all containers are running
docker-compose ps

# Expected output: All services should show "Up" status
```

**Services Started:**
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`
- MinIO: `localhost:9000` (API), `localhost:9001` (Console)
- pgAdmin: `localhost:5050` (optional)

## Step 2: Create MinIO Bucket (1 minute)

1. Open MinIO Console: http://localhost:9001
2. Login: `minioadmin` / `minioadmin`
3. Click **"Buckets"** → **"Create Bucket"**
4. Bucket name: `curtain-saas-dev`
5. Click **"Create Bucket"**

## Step 3: Setup Database (2 minutes)

```bash
# Navigate to Infrastructure project
cd backend/src/CurtainSaaS.Infrastructure

# Install EF Core tools (skip if already installed)
dotnet tool install --global dotnet-ef

# Create database migration
dotnet ef migrations add InitialCreate --startup-project ../CurtainSaaS.Api

# Apply migration to create database schema
dotnet ef database update --startup-project ../CurtainSaaS.Api

# Expected output: "Done." with no errors
```

**Troubleshooting:**
- If `dotnet ef` not found, add to PATH: `export PATH="$PATH:$HOME/.dotnet/tools"`
- If migration fails, check PostgreSQL is running: `docker-compose ps`

## Step 4: Run Backend API (1 minute)

```bash
# Navigate to backend root
cd ../../..  # or: cd backend

# Build solution
dotnet build

# Run API
dotnet run --project src/CurtainSaaS.Api
```

**Expected Output:**
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: https://localhost:7001
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5001
```

**Verify API is running:**
- Open browser: https://localhost:7001/swagger
- You should see Swagger UI with all endpoints

**Leave this terminal window open** - API is now running.

## Step 5: Test with Swagger (3 minutes)

### 5.1 Register a New Tenant

1. In Swagger UI, expand **POST /api/auth/register**
2. Click **"Try it out"**
3. Use this request body:

```json
{
  "tenantName": "My Curtain Store",
  "ownerEmail": "owner@example.com",
  "ownerPassword": "SecurePass123!",
  "ownerFullName": "John Doe"
}
```

4. Click **"Execute"**
5. **Copy the `token`** from response (you'll need this)

### 5.2 Authenticate in Swagger

1. Click **"Authorize"** button (top right)
2. Enter: `Bearer <your-token>` (replace `<your-token>` with actual token)
3. Click **"Authorize"**, then **"Close"**

### 5.3 Create a Customer

1. Expand **POST /api/customers**
2. Click **"Try it out"**
3. Use this request body:

```json
{
  "name": "Jane Smith",
  "phone": "+905551234567",
  "email": "jane@example.com",
  "address": "123 Main Street, Istanbul"
}
```

4. Click **"Execute"**
5. Should return 201 Created with customer ID

### 5.4 List Customers

1. Expand **GET /api/customers**
2. Click **"Try it out"** → **"Execute"**
3. Should return array with the customer you just created

**Success!** Your backend API is fully functional.

## Step 6: Run Frontend (Optional - 2 minutes)

```bash
# Open a NEW terminal window
cd frontend

# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

**Expected Output:**
```
  VITE v7.3.1  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

Open browser: http://localhost:5173/

**Note**: Frontend is scaffolded but UI components are not yet implemented. You'll see the Vite React template.

## Stopping Services

```bash
# Stop backend API: Press Ctrl+C in terminal

# Stop frontend: Press Ctrl+C in frontend terminal

# Stop Docker containers:
docker-compose down

# Stop Docker containers AND delete data:
docker-compose down -v
```

## Common Issues

### Issue: "Connection refused" when running API

**Solution**: 
```bash
# Ensure PostgreSQL is running
docker-compose ps

# If not running:
docker-compose up -d postgres
```

### Issue: "Port already in use"

**Solution**:
```bash
# Find process using port 5432 (PostgreSQL)
lsof -i :5432
# Kill the process or change port in docker-compose.yml

# Or stop conflicting services:
docker-compose down
```

### Issue: "Database curtainsaas_dev does not exist"

**Solution**:
```bash
# Recreate database
cd backend/src/CurtainSaaS.Infrastructure
dotnet ef database update --startup-project ../CurtainSaaS.Api
```

### Issue: "JWT token not working"

**Solution**:
1. Check token hasn't expired (24-hour expiration)
2. Re-login to get fresh token
3. Ensure "Bearer " prefix in Authorization header

### Issue: "Tenant context is not available" (403)

**Solution**:
- Ensure you're using token from `/api/auth/register` or `/api/auth/login`
- Token must contain valid `tenantId` claim
- Middleware requires authentication for all endpoints except auth routes

## Next Steps

1. **Explore the API**: Try different endpoints in Swagger
2. **Create a Measurement**: Use POST /api/measurements
3. **Generate a Quotation**: Use POST /api/quotations/from-measurement
4. **Convert to Order**: Use POST /api/orders/from-quotation
5. **Check Reports**: Use GET /api/reports/dashboard

## Additional Resources

- **Full Documentation**: See README.md
- **Architecture Guide**: See ARCHITECTURE.md
- **API Endpoints**: https://localhost:7001/swagger
- **Database Schema**: pgAdmin at http://localhost:5050

## Development Workflow

```bash
# Terminal 1: Infrastructure
docker-compose up

# Terminal 2: Backend API
cd backend
dotnet watch run --project src/CurtainSaaS.Api

# Terminal 3: Frontend (when implemented)
cd frontend
npm run dev
```

**Tip**: Use `dotnet watch run` instead of `dotnet run` for hot reloading during development.

## Production Deployment

For production deployment:
1. Update `appsettings.Production.json` with production connection strings
2. Set strong JWT signing key in environment variables
3. Configure CORS for production frontend URL
4. Set up HTTPS certificates
5. Use Azure App Service, AWS Elastic Beanstalk, or Docker containers

See README.md for detailed production deployment guide.

## Support

If you encounter issues not covered here:
1. Check the logs in terminal output
2. Review ARCHITECTURE.md for technical details
3. Verify Docker containers are running: `docker-compose ps`
4. Check database connectivity: `docker-compose logs postgres`

---

**Happy Coding! 🚀**
