# Deployment Strategy - Curtain SaaS

## Overview
This document outlines deployment strategies for the Curtain SaaS application across different environments and platforms.

---

## Table of Contents
1. [Environment Strategy](#environment-strategy)
2. [Azure Deployment](#azure-deployment)
3. [AWS Deployment](#aws-deployment)
4. [Docker Deployment](#docker-deployment)
5. [CI/CD Pipeline](#cicd-pipeline)
6. [Database Migration Strategy](#database-migration-strategy)
7. [Monitoring & Logging](#monitoring--logging)
8. [Backup & Disaster Recovery](#backup--disaster-recovery)
9. [Scaling Strategy](#scaling-strategy)

---

## Environment Strategy

### 1. Local Development
**Purpose**: Developer workstations
```
├── Backend: dotnet run (https://localhost:7001)
├── Database: PostgreSQL (Docker)
├── Cache: Redis (Docker)
├── Storage: MinIO (Docker)
└── Tools: Swagger UI, pgAdmin
```

**Setup**:
```bash
# Start infrastructure
docker-compose up -d

# Run migrations
cd backend/src/CurtainSaaS.Infrastructure
dotnet ef database update --startup-project ../CurtainSaaS.Api

# Start backend
cd ../..
dotnet run --project src/CurtainSaaS.Api
```

### 2. Staging Environment
**Purpose**: Pre-production testing, QA
```
├── Backend: Azure App Service (Staging slot)
├── Database: Azure Database for PostgreSQL
├── Cache: Azure Cache for Redis
├── Storage: Azure Blob Storage
└── URL: https://staging.curtainsaas.com
```

**Configuration**:
- Automatic deployment from `develop` branch
- Blue-green deployment with slot swapping
- Integration tests run before swap
- Database uses separate staging schema

### 3. Production Environment
**Purpose**: Live customer traffic
```
├── Backend: Azure App Service (Multi-region)
├── Database: Azure Database for PostgreSQL (HA)
├── Cache: Azure Cache for Redis (Premium)
├── Storage: Azure Blob Storage (GRS)
├── CDN: Azure CDN
└── URL: https://app.curtainsaas.com
```

**Configuration**:
- Deployment from `main` branch only
- Manual approval required
- Database backups every 6 hours
- Point-in-time restore enabled
- Geo-redundant storage

---

## Azure Deployment

### Architecture Diagram

```
                                  Internet
                                     │
                                     ▼
                        ┌─────────────────────┐
                        │   Azure Front Door  │
                        │  (Global Load Bal.) │
                        └──────────┬──────────┘
                                   │
                   ┌───────────────┼───────────────┐
                   │               │               │
         ┌─────────▼─────────┐    │    ┌─────────▼─────────┐
         │  App Service       │    │    │  App Service      │
         │  (West Europe)     │    │    │  (North Europe)   │
         │  - .NET 7          │    │    │  - .NET 7         │
         │  - Auto Scale      │    │    │  - Auto Scale     │
         └─────────┬──────────┘    │    └─────────┬─────────┘
                   │               │               │
                   └───────────────┼───────────────┘
                                   │
                   ┌───────────────┼───────────────┐
                   │               │               │
        ┌──────────▼────────┐     │    ┌──────────▼────────┐
        │  PostgreSQL       │     │    │  Redis Cache      │
        │  (Flexible)       │     │    │  (Premium)        │
        │  - HA Enabled     │     │    │  - Persistence    │
        │  - Auto Backup    │     │    │  - Clustering     │
        └───────────────────┘     │    └───────────────────┘
                                  │
                        ┌─────────▼─────────┐
                        │  Blob Storage     │
                        │  (GRS)            │
                        │  - Files          │
                        │  - Static Assets  │
                        └───────────────────┘
```

### Step-by-Step Azure Deployment

#### Prerequisites
```bash
# Install Azure CLI
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Login
az login

# Set subscription
az account set --subscription "YourSubscription"
```

#### 1. Create Resource Group
```bash
az group create \
  --name rg-curtainsaas-prod \
  --location westeurope
```

#### 2. Create PostgreSQL Database
```bash
az postgres flexible-server create \
  --name curtainsaas-db-prod \
  --resource-group rg-curtainsaas-prod \
  --location westeurope \
  --admin-user curtainadmin \
  --admin-password <strong-password> \
  --sku-name Standard_D2s_v3 \
  --tier GeneralPurpose \
  --version 16 \
  --storage-size 128 \
  --high-availability Enabled \
  --backup-retention 30

# Create database
az postgres flexible-server db create \
  --resource-group rg-curtainsaas-prod \
  --server-name curtainsaas-db-prod \
  --database-name curtainsaas

# Configure firewall (allow Azure services)
az postgres flexible-server firewall-rule create \
  --resource-group rg-curtainsaas-prod \
  --name curtainsaas-db-prod \
  --rule-name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0
```

#### 3. Create Redis Cache
```bash
az redis create \
  --name curtainsaas-cache-prod \
  --resource-group rg-curtainsaas-prod \
  --location westeurope \
  --sku Premium \
  --vm-size P1 \
  --enable-non-ssl-port false \
  --redis-version 6
```

#### 4. Create Storage Account
```bash
az storage account create \
  --name curtainsaasstorage \
  --resource-group rg-curtainsaas-prod \
  --location westeurope \
  --sku Standard_GRS \
  --kind StorageV2

# Create blob container
az storage container create \
  --name curtain-files \
  --account-name curtainsaasstorage \
  --public-access off
```

#### 5. Create App Service Plan
```bash
az appservice plan create \
  --name asp-curtainsaas-prod \
  --resource-group rg-curtainsaas-prod \
  --location westeurope \
  --sku P2V3 \
  --is-linux
```

#### 6. Create App Service
```bash
az webapp create \
  --name curtainsaas-api-prod \
  --resource-group rg-curtainsaas-prod \
  --plan asp-curtainsaas-prod \
  --runtime "DOTNET|7.0"

# Enable HTTPS only
az webapp update \
  --name curtainsaas-api-prod \
  --resource-group rg-curtainsaas-prod \
  --https-only true
```

#### 7. Configure App Settings
```bash
# Get connection strings
PG_CONN=$(az postgres flexible-server show-connection-string \
  --server-name curtainsaas-db-prod \
  --database-name curtainsaas \
  --admin-user curtainadmin \
  --admin-password <password> \
  --query connectionStrings.\"ado.net\" -o tsv)

REDIS_CONN=$(az redis list-keys \
  --name curtainsaas-cache-prod \
  --resource-group rg-curtainsaas-prod \
  --query primaryKey -o tsv)

STORAGE_CONN=$(az storage account show-connection-string \
  --name curtainsaasstorage \
  --resource-group rg-curtainsaas-prod \
  --query connectionString -o tsv)

# Set app settings
az webapp config appsettings set \
  --name curtainsaas-api-prod \
  --resource-group rg-curtainsaas-prod \
  --settings \
    ConnectionStrings__DefaultConnection="$PG_CONN" \
    ConnectionStrings__Redis="$REDIS_CONN:6380,ssl=True,abortConnect=False" \
    JwtOptions__SigningKey="<generate-secure-key-32-chars>" \
    JwtOptions__Issuer="CurtainSaasApi" \
    JwtOptions__Audience="CurtainSaasClient" \
    JwtOptions__ExpirationMinutes="1440" \
    S3Options__ConnectionString="$STORAGE_CONN" \
    S3Options__ContainerName="curtain-files"
```

#### 8. Deploy Application
```bash
# Build and publish
cd backend
dotnet publish src/CurtainSaaS.Api/CurtainSaaS.Api.csproj \
  -c Release \
  -o ./publish

# Create deployment package
cd publish
zip -r ../deploy.zip .

# Deploy to Azure
az webapp deployment source config-zip \
  --name curtainsaas-api-prod \
  --resource-group rg-curtainsaas-prod \
  --src ../deploy.zip
```

#### 9. Run Database Migrations
```bash
# Option 1: Run locally with production connection string
export ConnectionStrings__DefaultConnection="<production-connection>"
cd backend/src/CurtainSaaS.Infrastructure
dotnet ef database update --startup-project ../CurtainSaaS.Api

# Option 2: Use Azure CLI task in CI/CD pipeline
# (Recommended - automated in deployment pipeline)
```

#### 10. Configure Auto-Scaling
```bash
az monitor autoscale create \
  --resource-group rg-curtainsaas-prod \
  --resource curtainsaas-api-prod \
  --resource-type Microsoft.Web/serverfarms \
  --name autoscale-curtainsaas \
  --min-count 2 \
  --max-count 10 \
  --count 2

# Scale out rule (CPU > 70%)
az monitor autoscale rule create \
  --resource-group rg-curtainsaas-prod \
  --autoscale-name autoscale-curtainsaas \
  --condition "Percentage CPU > 70 avg 5m" \
  --scale out 2

# Scale in rule (CPU < 30%)
az monitor autoscale rule create \
  --resource-group rg-curtainsaas-prod \
  --autoscale-name autoscale-curtainsaas \
  --condition "Percentage CPU < 30 avg 5m" \
  --scale in 1
```

---

## AWS Deployment

### Architecture Diagram

```
                              Internet
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │   Route 53 (DNS)        │
                    │   + CloudFront (CDN)    │
                    └──────────┬──────────────┘
                               │
                    ┌──────────▼──────────┐
                    │  Application        │
                    │  Load Balancer      │
                    └──────────┬──────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
      ┌─────────▼────────┐    │    ┌─────────▼────────┐
      │  ECS Fargate     │    │    │  ECS Fargate     │
      │  (us-east-1a)    │    │    │  (us-east-1b)    │
      │  - Docker        │    │    │  - Docker        │
      │  - Auto Scale    │    │    │  - Auto Scale    │
      └─────────┬────────┘    │    └─────────┬────────┘
                │             │              │
                └─────────────┼──────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
   ┌──────────▼─────────┐    │    ┌──────────▼────────┐
   │  RDS PostgreSQL    │    │    │  ElastiCache      │
   │  (Multi-AZ)        │    │    │  Redis            │
   │  - Auto Backup     │    │    │  (Cluster Mode)   │
   └────────────────────┘    │    └───────────────────┘
                             │
                   ┌─────────▼─────────┐
                   │  S3 Bucket        │
                   │  (Versioned)      │
                   │  + CloudFront     │
                   └───────────────────┘
```

### Step-by-Step AWS Deployment

#### Prerequisites
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure credentials
aws configure
```

#### 1. Create VPC and Networking
```bash
# Create VPC
aws ec2 create-vpc \
  --cidr-block 10.0.0.0/16 \
  --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=curtainsaas-vpc}]'

# Create subnets (public and private in 2 AZs)
# ... (subnet creation commands)
```

#### 2. Create RDS PostgreSQL
```bash
aws rds create-db-instance \
  --db-instance-identifier curtainsaas-db \
  --db-instance-class db.t3.medium \
  --engine postgres \
  --engine-version 16.1 \
  --master-username curtainadmin \
  --master-user-password <strong-password> \
  --allocated-storage 100 \
  --storage-type gp3 \
  --multi-az \
  --backup-retention-period 30 \
  --db-name curtainsaas \
  --vpc-security-group-ids sg-xxxxx
```

#### 3. Create ElastiCache Redis
```bash
aws elasticache create-replication-group \
  --replication-group-id curtainsaas-redis \
  --replication-group-description "Curtain SaaS Redis Cluster" \
  --engine redis \
  --cache-node-type cache.r6g.large \
  --num-cache-clusters 2 \
  --automatic-failover-enabled
```

#### 4. Create S3 Bucket
```bash
aws s3 mb s3://curtainsaas-files-prod
aws s3api put-public-access-block \
  --bucket curtainsaas-files-prod \
  --public-access-block-configuration \
    "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"
```

#### 5. Create ECS Cluster with Fargate
```bash
# Create cluster
aws ecs create-cluster \
  --cluster-name curtainsaas-cluster \
  --capacity-providers FARGATE FARGATE_SPOT

# Create task definition
aws ecs register-task-definition \
  --cli-input-json file://task-definition.json

# Create service
aws ecs create-service \
  --cluster curtainsaas-cluster \
  --service-name curtainsaas-api \
  --task-definition curtainsaas-api:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --load-balancers file://load-balancers.json
```

**task-definition.json**:
```json
{
  "family": "curtainsaas-api",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "1024",
  "memory": "2048",
  "containerDefinitions": [
    {
      "name": "curtainsaas-api",
      "image": "<account-id>.dkr.ecr.us-east-1.amazonaws.com/curtainsaas:latest",
      "portMappings": [
        {
          "containerPort": 80,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "ASPNETCORE_ENVIRONMENT",
          "value": "Production"
        }
      ],
      "secrets": [
        {
          "name": "ConnectionStrings__DefaultConnection",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:xxx:secret:db-connection"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/curtainsaas",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "api"
        }
      }
    }
  ]
}
```

---

## Docker Deployment

### Production Docker Compose

```yaml
version: '3.8'

services:
  api:
    image: curtainsaas/api:latest
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "80:80"
      - "443:443"
    environment:
      - ASPNETCORE_ENVIRONMENT=Production
      - ASPNETCORE_URLS=http://+:80
    env_file:
      - .env.production
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    networks:
      - curtainsaas-network

  postgres:
    image: postgres:16-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      - POSTGRES_DB=curtainsaas
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD_FILE=/run/secrets/db_password
    secrets:
      - db_password
    restart: unless-stopped
    networks:
      - curtainsaas-network

  redis:
    image: redis:7-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    restart: unless-stopped
    networks:
      - curtainsaas-network

  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    volumes:
      - minio_data:/data
    environment:
      - MINIO_ROOT_USER=${MINIO_ROOT_USER}
      - MINIO_ROOT_PASSWORD=${MINIO_ROOT_PASSWORD}
    restart: unless-stopped
    networks:
      - curtainsaas-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - api
    restart: unless-stopped
    networks:
      - curtainsaas-network

volumes:
  postgres_data:
  redis_data:
  minio_data:

networks:
  curtainsaas-network:
    driver: bridge

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

### Dockerfile for Backend

```dockerfile
# Build stage
FROM mcr.microsoft.com/dotnet/sdk:7.0 AS build
WORKDIR /src

# Copy csproj files and restore
COPY ["src/CurtainSaaS.Api/CurtainSaaS.Api.csproj", "CurtainSaaS.Api/"]
COPY ["src/CurtainSaaS.Application/CurtainSaaS.Application.csproj", "CurtainSaaS.Application/"]
COPY ["src/CurtainSaaS.Infrastructure/CurtainSaaS.Infrastructure.csproj", "CurtainSaaS.Infrastructure/"]
COPY ["src/CurtainSaaS.Domain/CurtainSaaS.Domain.csproj", "CurtainSaaS.Domain/"]

RUN dotnet restore "CurtainSaaS.Api/CurtainSaaS.Api.csproj"

# Copy everything else and build
COPY src/ .
WORKDIR "/src/CurtainSaaS.Api"
RUN dotnet build "CurtainSaaS.Api.csproj" -c Release -o /app/build

# Publish stage
FROM build AS publish
RUN dotnet publish "CurtainSaaS.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:7.0 AS final
WORKDIR /app
EXPOSE 80
EXPOSE 443

# Copy published app
COPY --from=publish /app/publish .

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=60s --retries=3 \
  CMD curl -f http://localhost/health || exit 1

ENTRYPOINT ["dotnet", "CurtainSaaS.Api.dll"]
```

---

## CI/CD Pipeline

### GitHub Actions Workflow

**.github/workflows/deploy.yml**:
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]
  workflow_dispatch:

env:
  DOTNET_VERSION: '7.0.x'
  AZURE_WEBAPP_NAME: curtainsaas-api-prod

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup .NET
      uses: actions/setup-dotnet@v3
      with:
        dotnet-version: ${{ env.DOTNET_VERSION }}
    
    - name: Restore dependencies
      run: dotnet restore backend/CurtainSaaS.sln
    
    - name: Build
      run: dotnet build backend/CurtainSaaS.sln --no-restore -c Release
    
    - name: Run tests
      run: dotnet test backend/CurtainSaaS.sln --no-build -c Release --verbosity normal
    
    - name: Publish
      run: dotnet publish backend/src/CurtainSaaS.Api/CurtainSaaS.Api.csproj -c Release -o ./publish
    
    - name: Upload artifact
      uses: actions/upload-artifact@v3
      with:
        name: api-artifact
        path: ./publish

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://app.curtainsaas.com
    
    steps:
    - name: Download artifact
      uses: actions/download-artifact@v3
      with:
        name: api-artifact
        path: ./publish
    
    - name: Deploy to Azure Web App
      uses: azure/webapps-deploy@v2
      with:
        app-name: ${{ env.AZURE_WEBAPP_NAME }}
        publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
        package: ./publish
    
    - name: Run database migrations
      env:
        CONNECTION_STRING: ${{ secrets.PRODUCTION_DB_CONNECTION }}
      run: |
        dotnet tool install --global dotnet-ef
        dotnet ef database update --project ./publish

  notify:
    needs: [build, deploy]
    runs-on: ubuntu-latest
    if: always()
    
    steps:
    - name: Notify Slack
      uses: 8398a7/action-slack@v3
      with:
        status: ${{ job.status }}
        webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

---

## Database Migration Strategy

### Automated Migrations

```bash
# 1. Generate migration
dotnet ef migrations add <MigrationName> --startup-project ../CurtainSaaS.Api

# 2. Review generated files
# - Check Up() and Down() methods
# - Verify data integrity
# - Test rollback scenario

# 3. Apply in staging
export ConnectionStrings__DefaultConnection="<staging-connection>"
dotnet ef database update --startup-project ../CurtainSaaS.Api

# 4. Verify in staging
# - Run integration tests
# - Check data consistency
# - Test application functionality

# 5. Apply in production (via CI/CD)
# - Automated via GitHub Actions
# - With approval gate
# - Backup before migration
```

### Zero-Downtime Migration Strategy

1. **Backward-compatible changes**: Add new columns/tables without removing old ones
2. **Deploy application**: New code works with both old and new schema
3. **Run migration**: Add new schema elements
4. **Data migration**: Copy/transform data if needed
5. **Deploy again**: Remove old schema support from code
6. **Clean up**: Remove old columns/tables

---

## Monitoring & Logging

### Application Insights (Azure)

```csharp
// Add to Program.cs
builder.Services.AddApplicationInsightsTelemetry();
```

**appsettings.Production.json**:
```json
{
  "ApplicationInsights": {
    "ConnectionString": "InstrumentationKey=xxx"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft": "Warning"
    },
    "ApplicationInsights": {
      "LogLevel": {
        "Default": "Information"
      }
    }
  }
}
```

### Key Metrics to Monitor

1. **Application Health**
   - HTTP 5xx error rate
   - Response time (p50, p95, p99)
   - Request throughput (requests/sec)

2. **Database**
   - Connection pool utilization
   - Query execution time
   - Deadlocks and timeouts

3. **Cache**
   - Hit ratio
   - Eviction rate
   - Memory usage

4. **Business Metrics**
   - Active tenants
   - Orders per hour
   - System errors per tenant

### Alerts

```yaml
Alerts:
  - name: High Error Rate
    condition: error_rate > 5%
    window: 5 minutes
    action: PagerDuty, Email
  
  - name: High Response Time
    condition: p95_latency > 2000ms
    window: 5 minutes
    action: Slack, Email
  
  - name: Database CPU
    condition: cpu_usage > 80%
    window: 10 minutes
    action: Email, Scale Up
```

---

## Backup & Disaster Recovery

### Database Backups

**Azure**:
```bash
# Automated backups (configured)
- Frequency: Every 6 hours
- Retention: 30 days
- Point-in-time restore: Yes

# Manual backup
az postgres flexible-server backup create \
  --resource-group rg-curtainsaas-prod \
  --name curtainsaas-db-prod \
  --backup-name manual-backup-$(date +%Y%m%d)
```

**AWS**:
```bash
# Automated backups (configured)
- Frequency: Daily
- Retention: 30 days
- Point-in-time restore: Yes (5 minute granularity)

# Manual snapshot
aws rds create-db-snapshot \
  --db-instance-identifier curtainsaas-db \
  --db-snapshot-identifier manual-snapshot-$(date +%Y%m%d)
```

### File Storage Backups

**Azure Blob**: Enable soft delete and versioning
```bash
az storage account blob-service-properties update \
  --account-name curtainsaasstorage \
  --enable-versioning true \
  --enable-delete-retention true \
  --delete-retention-days 30
```

**AWS S3**: Enable versioning
```bash
aws s3api put-bucket-versioning \
  --bucket curtainsaas-files-prod \
  --versioning-configuration Status=Enabled
```

### Disaster Recovery Plan

**RTO**: 4 hours  
**RPO**: 6 hours

**Procedure**:
1. Declare incident
2. Switch to secondary region (if multi-region)
3. Restore database from latest backup
4. Deploy last known good application version
5. Verify functionality with smoke tests
6. Update DNS to point to DR environment
7. Notify customers via status page

---

## Scaling Strategy

### Horizontal Scaling

**Auto-scaling rules**:
- Scale out: CPU > 70% for 5 minutes → Add 2 instances
- Scale in: CPU < 30% for 10 minutes → Remove 1 instance
- Min instances: 2
- Max instances: 10

### Vertical Scaling

**Database**:
- Start: Standard_D2s_v3 (2 vCPUs, 8 GB RAM)
- Growth: Standard_D4s_v3 (4 vCPUs, 16 GB RAM)
- Peak: Standard_D8s_v3 (8 vCPUs, 32 GB RAM)

**App Service**:
- Start: P2V3 (2 cores, 8 GB RAM)
- Growth: P3V3 (4 cores, 16 GB RAM)

### Caching Strategy

1. **Redis caching layers**:
   - L1: In-memory cache (IMemoryCache) - 5 minute TTL
   - L2: Redis distributed cache - 1 hour TTL

2. **Cache keys**:
   ```
   products:{tenantId}:all          # 1 hour
   customer:{customerId}:timeline   # 5 minutes
   dashboard:{tenantId}:{date}      # 15 minutes
   ```

---

## Cost Optimization

### Azure Cost Estimates (Monthly)

| Resource | Tier | Cost (USD) |
|----------|------|------------|
| App Service (P2V3) x 2 | Production | $438 |
| PostgreSQL (D2s_v3) | Flexible Server | $184 |
| Redis (P1) | Premium | $151 |
| Blob Storage (100 GB) | GRS | $5 |
| **Total** | | **~$778/month** |

### Cost Optimization Tips

1. **Reserved Instances**: 30-40% savings with 1-year commitment
2. **Auto-shutdown**: Staging environment off-hours
3. **Blob lifecycle**: Move old files to cool/archive tier
4. **Right-sizing**: Monitor and adjust VM sizes

---

## Security Checklist

- [ ] HTTPS enforced
- [ ] Secrets in Key Vault/Secrets Manager
- [ ] Database firewall configured
- [ ] CORS restricted to frontend domain
- [ ] Rate limiting enabled
- [ ] DDoS protection enabled
- [ ] Vulnerability scanning enabled
- [ ] Audit logging enabled
- [ ] Backup encryption enabled
- [ ] SSL certificates auto-renewed

---

## Deployment Checklist

**Pre-Deployment**:
- [ ] Code reviewed and merged
- [ ] Tests passing (unit, integration)
- [ ] Database migration tested in staging
- [ ] Performance tested
- [ ] Security scan passed
- [ ] Documentation updated
- [ ] Rollback plan documented

**Deployment**:
- [ ] Notify team in Slack
- [ ] Database backup created
- [ ] Deploy application
- [ ] Run migrations
- [ ] Verify health checks
- [ ] Smoke test critical paths
- [ ] Monitor logs for 30 minutes

**Post-Deployment**:
- [ ] Review metrics dashboard
- [ ] Check error rates
- [ ] Verify customer reports
- [ ] Update status page
- [ ] Tag release in Git

---

**Version**: 1.0  
**Last Updated**: March 10, 2026  
**Owner**: DevOps Team
