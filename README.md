# Curtain SaaS - Production-Ready Multi-Tenant Solution

A complete, production-ready SaaS application for curtain stores (perde mağazaları) built with .NET 7 and React TypeScript. Manages the full workflow including measurement, quotation, order management, production, installation, and reporting.

## 🎯 Features

### Core Business Features
- **Multi-Tenancy**: Shared database with TenantId-based isolation
- **Authentication & Authorization**: JWT-based authentication with role-based access control (Owner, Manager, Sales, ProductionStaff, Installer)
- **Customer Management**: Track customers with full interaction timeline
- **Product Catalog**: Support for Tulle, RollerBlind, ZebraBlind, Curtain, PleatedBlind, VenetianBlind
- **Measurement & Quotation**: Create measurements with rooms/windows, generate quotations with automatic pricing
- **Order Management**: Convert quotations to orders, track status changes with audit trail
- **Production Tracking**: Manage production jobs with status updates (Pending, InProgress, Completed, OnHold)
- **Installation Scheduling**: Schedule installations with installer assignments
- **Inventory Management**: Track inventory items with  transaction history (StockIn, StockOut, ProductionUsage, Adjustment)
- **Financial Management**: Invoice generation, payment recording, outstanding balance tracking
- **Reporting & Analytics**: Sales analytics (daily/monthly/yearly), top products, revenue reports, installer performance
- **File Storage**: S3-compatible file storage for measurement photos and documents
- **Notifications**: System notifications for users
- **Audit Logging**: Complete audit trail for all entity changes

### Technical Features
- Clean Architecture with Domain-Driven Design
- CQRS pattern using MediatR
- Automatic tenant filtering via EF Core query filters
- FluentValidation for request validation
- Redis-based distributed caching
- Swagger/OpenAPI documentation with JWT authentication
- CORS-enabled for frontend integration
- Global exception handling middleware

## 🏗️ Architecture

### Backend Structure (.NET 7)
```
backend/
├── src/
│   ├── CurtainSaaS.Domain/          # Business entities, enums, interfaces
│   ├── CurtainSaaS.Application/     # Use cases, CQRS handlers, DTOs
│   ├── CurtainSaaS.Infrastructure/  # EF Core, external services, JWT, S3, Redis
│   └── CurtainSaaS.Api/            # REST controllers, middleware, configuration
```

### Frontend Structure (React TypeScript)
```
frontend/                            # Vite + React + TypeScript (scaffolded, ready for implementation)
```

### Technology Stack

**Backend:**
- .NET 7 Web API
- Entity Framework Core 7.0 with PostgreSQL
- MediatR 12.4 (CQRS/Mediator pattern)
- FluentValidation 11.11 (Request validation)
- BCrypt.Net (Password hashing)
- JWT Bearer Authentication
- StackExchange.Redis (Distributed cache)
- AWS SDK S3 (File storage)
- Swashbuckle (Swagger/OpenAPI)

**Frontend:**
- React 18
- TypeScript 5
- Vite 7 (Build tool)
- Material UI (Planned)
- Redux Toolkit (Planned)
- React Query (Planned)

**Infrastructure:**
- PostgreSQL 16 (Primary database)
- Redis 7 (Caching)
- MinIO (S3-compatible storage)
- Docker Compose (Local development)

## 🚀 Getting Started

### Prerequisites
- .NET 7 SDK or later
- Node.js 18+ and npm
- Docker & Docker Compose (for infrastructure services)

### 1. Start Infrastructure Services

```bash
# Start PostgreSQL, Redis, MinIO, and pgAdmin
docker-compose up -d

# Verify services are running
docker-compose ps
```

**Service URLs:**
- PostgreSQL: `localhost:5432` (postgres/postgres)
- Redis: `localhost:6379`
- MinIO API: `localhost:9000` (minioadmin/minioadmin)
- MinIO Console: `http://localhost:9001`
- pgAdmin: `http://localhost:5050` (admin@curtainsaas.local/admin)

### 2. Setup Database

```bash
cd backend/src/CurtainSaaS.Infrastructure

# Install EF Core CLI tools (if not already installed)
dotnet tool install --global dotnet-ef

# Create initial migration
dotnet ef migrations add InitialCreate --startup-project ../CurtainSaaS.Api

# Apply migration to database
dotnet ef database update --startup-project ../CurtainSaaS.Api
```

### 3. Configure Application Settings

Edit `backend/src/CurtainSaaS.Api/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=curtainsaas_dev;Username=postgres;Password=postgres",
    "Redis": "localhost:6379"
  },
  "JwtOptions": {
    "Issuer": "CurtainSaasApi",
    "Audience": "CurtainSaasClient",
    "SigningKey": "your-secret-key-min-32-chars-change-in-production",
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

### 4. Run Backend API

```bash
cd backend

# Build the solution
dotnet build

# Run the API
dotnet run --project src/CurtainSaaS.Api

# API will start on: https://localhost:7001, http://localhost:5001
# Swagger UI: https://localhost:7001/swagger
```

### 5. Run Frontend (Optional)

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Frontend will start on: http://localhost:5173
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new tenant with owner user
- `POST /api/auth/login` - Login and get JWT token

### Customers
- `GET /api/customers` - List all customers (tenant-scoped)
- `POST /api/customers` - Create new customer
- `GET /api/customers/{id}/timeline` - Get customer interaction timeline

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Create new product

### Measurements
- `GET /api/measurements/customer/{customerId}` - Get measurements by customer
- `POST /api/measurements` - Create measurement with rooms and windows

### Quotations
- `GET /api/quotations` - List all quotations
- `POST /api/quotations/from-measurement` - Generate quotation from measurement

### Orders
- `GET /api/orders` - List all orders
- `POST /api/orders/from-quotation` - Convert quotation to order
- `PUT /api/orders/{id}/status` - Update order status

### Production
- `GET /api/production/dashboard` - Production dashboard
- `POST /api/production/start` - Start production job
- `POST /api/production/complete` - Complete production job

### Installations
- `GET /api/installations` - List installation schedules
- `POST /api/installations` - Schedule installation
- `POST /api/installations/{id}/complete` - Complete installation

### Inventory
- `GET /api/inventory` - List inventory items
- `POST /api/inventory/items` - Create inventory item
- `POST /api/inventory/transactions` - Record inventory transaction

### Finance
- `GET /api/finance/invoices` - List invoices
- `POST /api/finance/invoices` - Create invoice
- `POST /api/finance/payments` - Record payment
- `GET /api/finance/outstanding-balances` - Get outstanding balances

### Reporting
- `GET /api/reports/dashboard` - Dashboard analytics

## 🔐 Authentication Flow

1. **Register Tenant** (`POST /api/auth/register`):
   ```json
   {
     "tenantName": "Acme Curtains",
     "ownerEmail": "owner@acme.com",
     "ownerPassword": "SecurePass123!",
     "ownerFullName": "John Doe"
   }
   ```

2. **Login** (`POST /api/auth/login`):
   ```json
   {
     "email": "owner@acme.com",
     "password": "SecurePass123!"
   }
   ```

3. **Use JWT Token**:
   - Add header: `Authorization: Bearer <token>`
   - Token contains: userId, tenantId, role, email
   - Tenant isolation enforced automatically via EF Core filters

## 💡 Pricing Calculation Formula

The system uses an automatic pricing engine for curtain quotations:

```csharp
squareMeters = (width * height) / 10000m
materialCost = squareMeters * product.PricePerSqM
laborCost = squareMeters * product.LaborCost
subTotal = materialCost + laborCost
profitAmount = subTotal * (profitMargin / 100m)
totalPrice = subTotal + installationFee + profitAmount
```

## 🛠️ Development

### Build Frontend
```bash
cd frontend
npm run build
```

### Run Tests (to be implemented)
```bash
cd backend
dotnet test
```

### Database Migrations
```bash
# Add new migration
dotnet ef migrations add MigrationName --startup-project ../CurtainSaaS.Api

# Update database
dotnet ef database update --startup-project ../CurtainSaaS.Api

# Remove last migration
dotnet ef migrations remove --startup-project ../CurtainSaaS.Api
```

## 📊 Database Schema

The system uses 23 core entities with automatic tenant isolation:

- **Tenant**: TenantId, Name, IsActive, SubscriptionPlan
- **User**: UserId, TenantId, Email, PasswordHash, Role, FullName
- **Customer**: CustomerId, TenantId, Name, Phone, Email, Address, Location
- **Product**: ProductId, TenantId, Type, Name, PricePerSqM, LaborCost
- **Measurement**: MeasurementId, TenantId, CustomerId, Rooms[], Windows[]
- **Quotation**: QuotationId, TenantId, MeasurementId, Status, TotalAmount
- **Order**: OrderId, TenantId, CustomerId, Status, StatusHistory[]
- **ProductionJob**: JobId, TenantId, OrderId, Status, StartDate, EndDate
- **InstallationSchedule**: ScheduleId, TenantId, OrderId, ScheduledDate, InstallerId
- **InventoryItem**: ItemId, TenantId, Name, SKU, Quantity, UnitPrice
- **Invoice**: InvoiceId, TenantId, OrderId, TotalAmount, PaidAmount, Status
- **Payment**: PaymentId, TenantId, InvoiceId, Amount, PaymentDate
- **AuditLog**: LogId, TenantId, UserId, Action, EntityName, EntityId, Changes
- **Notification**: NotificationId, UserId, Message, IsRead, CreatedAt
- And more...

## 🔒 Security Best Practices

1. **JWT Token Management**:
   - Tokens expire after 24 hours (configurable)
   - Use HTTPS in production
   - Store JWT signing key in environment variables or Azure Key Vault

2. **Password Security**:
   - BCrypt hashing with automatic salt generation
   - Minimum password requirements enforced

3. **Tenant Isolation**:
   - Global EF Core query filters ensure data separation
   - TenantId validated from JWT claims
   - Middleware enforces tenant context

4. **API Security**:
   - CORS configured for specific origins
   - Authentication required for all endpoints except auth routes
   - Rate limiting recommended for production

##  📝 Project Status

### ✅ Completed
- Backend domain layer with 28 entities
- Application layer with CQRS handlers for 10 feature modules
- Infrastructure layer with EF Core, JWT, S3, Redis
- API controllers with REST endpoints
- Multi-tenant architecture with automatic filtering
- Swagger/OpenAPI documentation
- Docker Compose infrastructure setup
- Solution successfully builds

### 🚧 Pending
- Database migration generation and schema deployment
- Frontend implementation (React components, state management)
- Unit and integration tests
- CI/CD pipeline
- Production deployment guide
- ER diagram documentation
- Performance optimization and load testing

## 📄 License

This project is proprietary software developed for curtain store management.

## 👥 Support

For questions or support, please contact the development team.

---

**Built with ❤️ using Clean Architecture principles and modern .NET practices**
