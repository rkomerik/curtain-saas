# Deployment Guide - Curtain SaaS

This guide provides step-by-step instructions for deploying the Curtain SaaS application to production.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Production Deployment Options](#production-deployment-options)
4. [Azure Deployment](#azure-deployment)
5. [AWS Deployment](#aws-deployment)
6. [Docker Deployment](#docker-deployment)
7. [Database Migration](#database-migration)
8. [Environment Configuration](#environment-configuration)
9. [Post-Deployment Checklist](#post-deployment-checklist)
10. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Prerequisites

### Development Machine
- **.NET 7 SDK** or later
- **Node.js 18+** and npm
- **Docker Desktop** (for local infrastructure)
- **PostgreSQL** client tools
- **Git**

### Production Requirements
- **Cloud Provider Account** (Azure, AWS, or DigitalOcean)
- **Domain name** with DNS access
- **SSL Certificate** (or use Let's Encrypt)
- **SMTP Server** for email notifications (optional)

---

## Local Development Setup

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/curtain-saas.git
cd curtain-saas
```

### 2. Start Infrastructure Services
```bash
# Start PostgreSQL, Redis, MinIO
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 3. Apply Database Migrations
```bash
cd backend/src/CurtainSaaS.Infrastructure

# Create initial migration (if not exists)
dotnet ef migrations add InitialCreate --startup-project ../CurtainSaaS.Api

# Apply migration
dotnet ef database update --startup-project ../CurtainSaaS.Api
```

### 4. Configure Backend
Edit `backend/src/CurtainSaaS.Api/appsettings.Development.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=curtainsaas_dev;Username=postgres;Password=postgres",
    "Redis": "localhost:6379"
  },
  "JwtOptions": {
    "SigningKey": "your-secret-key-min-32-characters-long",
    "ExpirationMinutes": 1440
  },
  "S3Options": {
    "ServiceUrl": "http://localhost:9000",
    "AccessKey": "minioadmin",
    "SecretKey": "minioadmin",
    "BucketName": "curtain-saas-dev"
  }
}
```

### 5. Run Backend
```bash
cd backend
dotnet run --project src/CurtainSaaS.Api
```
Backend will be available at: https://localhost:7001

### 6. Configure Frontend
Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5001/api
VITE_ENV=development
```

### 7. Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend will be available at: http://localhost:5173

---

## Production Deployment Options

### Option 1: Azure App Service (Recommended for .NET)
- **Backend**: Azure App Service (Windows or Linux)
- **Database**: Azure Database for PostgreSQL
- **Cache**: Azure Cache for Redis
- **Storage**: Azure Blob Storage
- **Frontend**: Azure Static Web Apps or App Service

### Option 2: AWS
- **Backend**: AWS Elastic Beanstalk or ECS
- **Database**: Amazon RDS PostgreSQL
- **Cache**: Amazon ElastiCache for Redis
- **Storage**: Amazon S3
- **Frontend**: AWS Amplify or CloudFront + S3

### Option 3: Docker Containers (Any Cloud)
- **Container Registry**: Docker Hub / Azure ACR / AWS ECR
- **Orchestration**: Docker Compose / Kubernetes / Azure Container Apps
- **Database**: Managed PostgreSQL service
- **Cache**: Managed Redis service
- **Storage**: S3-compatible service

---

## Azure Deployment

### 1. Create Azure Resources

```bash
# Login to Azure
az login

# Set variables
RESOURCE_GROUP="curtain-saas-rg"
LOCATION="westeurope"
APP_NAME="curtain-saas-api"
POSTGRES_SERVER="curtain-saas-db"
REDIS_NAME="curtain-saas-cache"

# Create resource group
az group create --name $RESOURCE_GROUP --location $LOCATION

# Create PostgreSQL server
az postgres flexible-server create \
  --resource-group $RESOURCE_GROUP \
  --name $POSTGRES_SERVER \
  --location $LOCATION \
  --admin-user adminuser \
  --admin-password "YourSecurePassword123!" \
  --sku-name Standard_B1ms \
  --version 16

# Create database
az postgres flexible-server db create \
  --resource-group $RESOURCE_GROUP \
  --server-name $POSTGRES_SERVER \
  --database-name curtainsaas

# Create Redis cache
az redis create \
  --name $REDIS_NAME \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --sku Basic \
  --vm-size c0

# Create storage account
az storage account create \
  --name curtainsaasstorage \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --sku Standard_LRS

# Create blob container
az storage container create \
  --name curtain-files \
  --account-name curtainsaasstorage
```

### 2. Create App Service

```bash
# Create App Service Plan
az appservice plan create \
  --name curtain-saas-plan \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION \
  --sku B1 \
  --is-linux

# Create Web App
az webapp create \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --plan curtain-saas-plan \
  --runtime "DOTNET|7.0"
```

### 3. Configure App Settings

```bash
# Get connection strings
POSTGRES_CONN=$(az postgres flexible-server show-connection-string \
  --server-name $POSTGRES_SERVER \
  --database-name curtainsaas \
  --admin-user adminuser \
  --admin-password "YourSecurePassword123!" \
  --query connectionStrings.\"ado.net\" -o tsv)

REDIS_KEY=$(az redis list-keys \
  --name $REDIS_NAME \
  --resource-group $RESOURCE_GROUP \
  --query primaryKey -o tsv)

# Set app settings
az webapp config appsettings set \
  --name $APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --settings \
    ConnectionStrings__DefaultConnection="$POSTGRES_CONN" \
    ConnectionStrings__Redis="$REDIS_NAME.redis.cache.windows.net:6380,password=$REDIS_KEY,ssl=True" \
    JwtOptions__SigningKey="your-production-secret-key-change-this" \
    JwtOptions__Issuer="CurtainSaasApi" \
    JwtOptions__Audience="CurtainSaasClient" \
    JwtOptions__ExpirationMinutes="1440"
```

### 4. Deploy Backend

```bash
cd backend

# Build and publish
dotnet publish src/CurtainSaaS.Api/CurtainSaaS.Api.csproj -c Release -o ./publish

# Create deployment zip
cd publish
zip -r ../deploy.zip .
cd ..

# Deploy to Azure
az webapp deployment source config-zip \
  --resource-group $RESOURCE_GROUP \
  --name $APP_NAME \
  --src deploy.zip
```

### 5. Run Database Migrations

```bash
# Update connection string in appsettings.Production.json
# Then run migrations
cd backend/src/CurtainSaaS.Infrastructure
dotnet ef database update --startup-project ../CurtainSaaS.Api --configuration Release
```

### 6. Deploy Frontend (Azure Static Web Apps)

```bash
cd frontend

# Build for production
npm run build

# Install Azure Static Web Apps CLI
npm install -g @azure/static-web-apps-cli

# Deploy (follow prompts)
swa deploy --app-location ./dist
```

Or manually:
```bash
# Create Static Web App
az staticwebapp create \
  --name curtain-saas-frontend \
  --resource-group $RESOURCE_GROUP \
  --location $LOCATION

# Upload dist folder via Azure Portal or GitHub Actions
```

---

## AWS Deployment

### 1. Create AWS Resources

```bash
# Set variables
REGION="eu-central-1"
APP_NAME="curtain-saas"

# Create RDS PostgreSQL
aws rds create-db-instance \
  --db-instance-identifier curtain-saas-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 16.1 \
  --master-username adminuser \
  --master-user-password YourSecurePassword123! \
  --allocated-storage 20 \
  --region $REGION

# Create ElastiCache Redis
aws elasticache create-cache-cluster \
  --cache-cluster-id curtain-saas-redis \
  --cache-node-type cache.t3.micro \
  --engine redis \
  --num-cache-nodes 1 \
  --region $REGION

# Create S3 bucket
aws s3 mb s3://curtain-saas-files --region $REGION
```

### 2. Deploy with Elastic Beanstalk

```bash
# Initialize EB CLI
eb init -p "64bit Amazon Linux 2/2.0 (.NET Core)" --region $REGION curtain-saas

# Create environment
eb create curtain-saas-prod

# Set environment variables
eb setenv \
  ConnectionStrings__DefaultConnection="Host=your-rds-endpoint;Database=curtainsaas;Username=adminuser;Password=YourSecurePassword123!" \
  ConnectionStrings__Redis="your-redis-endpoint:6379" \
  JwtOptions__SigningKey="your-production-secret-key" \
  S3Options__BucketName="curtain-saas-files"

# Deploy
eb deploy
```

### 3. Deploy Frontend to CloudFront + S3

```bash
cd frontend

# Build
npm run build

# Upload to S3
aws s3 sync dist/ s3://curtain-saas-frontend --delete

# Create CloudFront distribution (via AWS Console or CLI)
# Point to S3 bucket origin
```

---

## Docker Deployment

### 1. Create Production Dockerfile (Backend)

Create `backend/Dockerfile`:
```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:7.0 AS build
WORKDIR /src
COPY ["src/CurtainSaaS.Api/CurtainSaaS.Api.csproj", "src/CurtainSaaS.Api/"]
COPY ["src/CurtainSaaS.Application/CurtainSaaS.Application.csproj", "src/CurtainSaaS.Application/"]
COPY ["src/CurtainSaaS.Infrastructure/CurtainSaaS.Infrastructure.csproj", "src/CurtainSaaS.Infrastructure/"]
COPY ["src/CurtainSaaS.Domain/CurtainSaaS.Domain.csproj", "src/CurtainSaaS.Domain/"]
RUN dotnet restore "src/CurtainSaaS.Api/CurtainSaaS.Api.csproj"
COPY . .
WORKDIR "/src/src/CurtainSaaS.Api"
RUN dotnet build "CurtainSaaS.Api.csproj" -c Release -o /app/build

FROM build AS publish
RUN dotnet publish "CurtainSaaS.Api.csproj" -c Release -o /app/publish

FROM mcr.microsoft.com/dotnet/aspnet:7.0 AS final
WORKDIR /app
COPY --from=publish /app/publish .
EXPOSE 80
ENTRYPOINT ["dotnet", "CurtainSaaS.Api.dll"]
```

### 2. Create Production Dockerfile (Frontend)

Create `frontend/Dockerfile`:
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 3. Production Docker Compose

Create `docker-compose.prod.yml`:
```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: curtainsaas
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always

  redis:
    image: redis:7-alpine
    restart: always

  backend:
    build: ./backend
    environment:
      ConnectionStrings__DefaultConnection: "Host=postgres;Port=5432;Database=curtainsaas;Username=${DB_USER};Password=${DB_PASSWORD}"
      ConnectionStrings__Redis: "redis:6379"
      JwtOptions__SigningKey: ${JWT_SECRET_KEY}
      S3Options__ServiceUrl: ${S3_URL}
      S3Options__AccessKey: ${S3_ACCESS_KEY}
      S3Options__SecretKey: ${S3_SECRET_KEY}
    depends_on:
      - postgres
      - redis
    restart: always

  frontend:
    build: ./frontend
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - backend
    restart: always

volumes:
  postgres_data:
```

### 4. Deploy
```bash
# Set environment variables
export DB_USER=adminuser
export DB_PASSWORD=YourSecurePassword123!
export JWT_SECRET_KEY=your-production-secret-key

# Build and start
docker-compose -f docker-compose.prod.yml up -d

# Run migrations
docker-compose exec backend dotnet ef database update
```

---

## Database Migration

### Apply Migrations in Production

```bash
# Option 1: Manual via CLI
cd backend/src/CurtainSaaS.Infrastructure
dotnet ef database update --startup-project ../CurtainSaaS.Api --connection "Host=prod-db;Database=curtainsaas;Username=admin;Password=xxx"

# Option 2: Automatic on app startup
# Add to Program.cs:
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    context.Database.Migrate(); // Auto-apply migrations
}
```

### Rollback Migration
```bash
# Rollback to specific migration
dotnet ef database update PreviousMigrationName --startup-project ../CurtainSaaS.Api
```

---

## Environment Configuration

### Backend Configuration (appsettings.Production.json)

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=prod-db.example.com;Port=5432;Database=curtainsaas;Username=admin;Password=SecurePass;SSL Mode=Require",
    "Redis": "redis.example.com:6380,password=xxx,ssl=True"
  },
  "JwtOptions": {
    "Issuer": "https://api.curtainsaas.com",
    "Audience": "https://curtainsaas.com",
    "SigningKey": "your-production-secret-key-min-32-chars",
    "ExpirationMinutes": 1440
  },
  "S3Options": {
    "ServiceUrl": "https://s3.amazonaws.com",
    "AccessKey": "YOUR_ACCESS_KEY",
    "SecretKey": "YOUR_SECRET_KEY",
    "BucketName": "curtain-saas-prod"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Warning",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "api.curtainsaas.com"
}
```

### Frontend Configuration (.env.production)

```env
VITE_API_BASE_URL=https://api.curtainsaas.com/api
VITE_ENV=production
```

---

## Post-Deployment Checklist

### Security
- [ ] HTTPS/SSL certificate installed and enforced
- [ ] JWT signing key is strong (32+ characters) and secret
- [ ] Database passwords are strong and stored securely
- [ ] CORS is restricted to frontend domain only
- [ ] API rate limiting enabled
- [ ] File upload size limits configured
- [ ] SQL injection prevention verified (via EF Core parameterized queries)
- [ ] XSS protection headers enabled

### Performance
- [ ] Database indexes created (see ER_DIAGRAM.md)
- [ ] Redis cache configured and working
- [ ] CDN configured for frontend assets
- [ ] Gzip compression enabled
- [ ] Connection pooling configured

### Monitoring
- [ ] Application logging configured (Serilog/Application Insights)
- [ ] Error tracking enabled (Sentry/AppInsights)
- [ ] Health check endpoint configured (`/health`)
- [ ] Uptime monitoring configured (Pingdom/UptimeRobot)
- [ ] Performance monitoring enabled (New Relic/Datadog)

### Backup
- [ ] Database automated backups configured (daily)
- [ ] Backup retention policy set (30 days minimum)
- [ ] Backup restoration tested
- [ ] S3 versioning enabled for file storage

### Documentation
- [ ] API documentation accessible (Swagger UI)
- [ ] Admin credentials documented securely
- [ ] Deployment runbook created
- [ ] Disaster recovery plan documented

---

## Monitoring & Maintenance

### Health Check Endpoint

Add to Program.cs:
```csharp
app.MapHealthChecks("/health");
```

### Logging with Serilog

Install packages:
```bash
dotnet add package Serilog.AspNetCore
dotnet add package Serilog.Sinks.ApplicationInsights
```

Configure in Program.cs:
```csharp
builder.Host.UseSerilog((context, configuration) =>
{
    configuration
        .WriteTo.Console()
        .WriteTo.ApplicationInsights(
            builder.Configuration["ApplicationInsights:InstrumentationKey"],
            TelemetryConverter.Traces);
});
```

### Database Maintenance

```sql
-- Weekly: Analyze tables
ANALYZE;

-- Monthly: Vacuum
VACUUM ANALYZE;

-- Check database size
SELECT pg_size_pretty(pg_database_size('curtainsaas'));

-- Check table sizes
SELECT 
    relname AS table_name,
    pg_size_pretty(pg_total_relation_size(relid)) AS total_size
FROM pg_catalog.pg_statio_user_tables
ORDER BY pg_total_relation_size(relid) DESC;
```

### Scaling Considerations

**Horizontal Scaling:**
- Add multiple API instances behind a load balancer
- Use Redis for distributed session/cache
- Ensure database can handle increased connections

**Vertical Scaling:**
- Upgrade App Service SKU (Azure) or instance type (AWS)
- Increase database compute resources
- Increase Redis cache size

---

## Troubleshooting

### Common Issues

**1. Database connection fails**
- Check connection string
- Verify firewall rules allow API server IP
- Test connection with `psql` client

**2. Redis connection fails**
- Verify Redis endpoint and port
- Check SSL/TLS settings
- Test with `redis-cli`

**3. S3 file upload fails**
- Verify bucket exists
- Check IAM permissions
- Verify CORS policy on bucket

**4. JWT authentication fails**
- Verify signing key matches between environments
- Check token expiration
- Verify issuer/audience match

**5. CORS errors**
- Verify frontend origin in CORS policy
- Check HTTPS vs HTTP mismatch
- Verify credentials flag

---

## Rollback Procedure

1. **Stop new deployments**
2. **Revert to previous Docker image:**
   ```bash
   docker pull curtainsaas/api:v1.0.0
   docker-compose up -d backend
   ```
3. **Rollback database migration:**
   ```bash
   dotnet ef database update PreviousMigration
   ```
4. **Monitor logs for errors**
5. **Verify health check endpoint**

---

## Support & Contacts

- **DevOps Team**: devops@company.com
- **Database Admin**: dba@company.com
- **On-Call Engineer**: +1-XXX-XXX-XXXX

---

**Document Version**: 1.0  
**Last Updated**: March 2026  
**Next Review**: June 2026
