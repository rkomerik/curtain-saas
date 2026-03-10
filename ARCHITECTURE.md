# Curtain SaaS - Architecture Documentation

## Overview
This document describes the architecture and technical design decisions for the Curtain SaaS multi-tenant application.

## Architecture Pattern

### Clean Architecture Layers

```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│     (CurtainSaaS.Api)              │
│  - Controllers                      │
│  - Middleware                       │
│  - Program.cs Configuration         │
└────────────┬────────────────────────┘
             │
┌────────────▼────────────────────────┐
│       Application Layer             │
│   (CurtainSaaS.Application)        │
│  - CQRS Handlers (MediatR)         │
│  - DTOs & Models                    │
│  - Validation (FluentValidation)   │
│  - Business Logic                   │
│  - Pricing Engine                   │
└────────────┬────────────────────────┘
             │
┌────────────▼────────────────────────┐
│     Infrastructure Layer            │
│  (CurtainSaaS.Infrastructure)      │
│  - EF Core DbContext                │
│  - External Services                │
│  - JWT Authentication               │
│  - File Storage (S3)                │
│  - Caching (Redis)                  │
│  - Email/Notifications              │
└────────────┬────────────────────────┘
             │
┌────────────▼────────────────────────┐
│         Domain Layer                │
│     (CurtainSaaS.Domain)           │
│  - Entities                         │
│  - Enums                            │
│  - Value Objects                    │
│  - Domain Interfaces                │
└─────────────────────────────────────┘
```

## Multi-Tenancy Strategy

### Shared Database with TenantId Column

**Approach**: Single database, single schema, with `TenantId` column on all tenant-scoped entities.

**Advantages**:
- ✅ Cost-effective for small to medium stores
- ✅ Easy to maintain and deploy
- ✅ Efficient resource utilization
- ✅ Simple backup and disaster recovery
- ✅ Atomic cross-tenant operations (if needed)

**Implementation**:
1. **Base Entity Classes**:
   ```csharp
   public abstract class BaseEntity
   {
       public Guid Id { get; set; }
       public DateTime CreatedAt { get; set; }
       public DateTime UpdatedAt { get; set; }
   }

   public abstract class TenantEntity : BaseEntity, ITenantEntity
   {
       public Guid TenantId { get; set; }
       public virtual Tenant Tenant { get; set; } = null!;
   }
   ```

2. **Global Query Filter** (enforced in EF Core):
   ```csharp
   protected override void OnModelCreating(ModelBuilder modelBuilder)
   {
       foreach (var entityType in modelBuilder.Model.GetEntityTypes())
       {
           if (typeof(ITenantEntity).IsAssignableFrom(entityType.ClrType))
           {
               var parameter = Expression.Parameter(entityType.ClrType, "e");
               var property = Expression.Property(parameter, nameof(ITenantEntity.TenantId));
               var tenantId = Expression.Constant(_currentUserService.TenantId);
               var filter = Expression.Lambda(Expression.Equal(property, tenantId), parameter);
               modelBuilder.Entity(entityType.ClrType).HasQueryFilter(filter);
           }
       }
   }
   ```

3. **Tenant Context Extraction**:
   - JWT token contains `tenantId` claim
   - `CurrentUserService` extracts `TenantId` from `HttpContext.User`
   - `TenantContextMiddleware` validates tenant context on each request
   - EF Core automatically filters all queries by `TenantId`

## Authentication & Authorization

### JWT Bearer Token Flow

```
┌────────────┐                  ┌────────────┐                  ┌────────────┐
│   Client   │                  │  API       │                  │  Database  │
└─────┬──────┘                  └──────┬─────┘                  └──────┬─────┘
      │                                │                               │
      │  POST /api/auth/register       │                               │
      ├───────────────────────────────>│  Create Tenant & Owner        │
      │                                ├──────────────────────────────>│
      │  { token, userId, tenantId }   │                               │
      │<───────────────────────────────┤                               │
      │                                │                               │
      │  POST /api/auth/login          │                               │
      ├───────────────────────────────>│  Validate Credentials         │
      │                                ├──────────────────────────────>│
      │  { token, userId, tenantId }   │  Generate JWT Token           │
      │<───────────────────────────────┤                               │
      │                                │                               │
      │  GET /api/customers            │                               │
      │  Authorization: Bearer <token> │                               │
      ├───────────────────────────────>│  Extract TenantId from JWT    │
      │                                ├──────────────────────────────>│
      │                                │  Query WHERE TenantId = ?     │
      │  [ customers ]                 │                               │
      │<───────────────────────────────┤                               │
```

### JWT Token Structure

```json
{
  "sub": "user-guid",
  "tenantId": "tenant-guid",
  "role": "Owner",
  "email": "owner@example.com",
  "iss": "CurtainSaasApi",
  "aud": "CurtainSaasClient",
  "exp": 1234567890
}
```

### Role-Based Access Control

**Roles**:
- `Owner`: Full access to all tenant resources, can manage users
- `Manager`: Access to orders, production, inventory, finance
- `Sales`: Access to customers, measurements, quotations, orders
- `ProductionStaff`: Access to production jobs and inventory
- `Installer`: Access to installation schedules

**Authorization** (example):
```csharp
[Authorize(Roles = "Owner,Manager")]
[HttpPost]
public async Task<IActionResult> CreateUser(CreateUserCommand command)
{
    // Only Owner and Manager can create users
}
```

## CQRS Pattern with MediatR

### Command Query Separation

**Commands** (write operations):
- Create, Update, Delete operations
- Return: Entity ID or Unit (void)
- Examples: `CreateCustomerCommand`, `UpdateOrderStatusCommand`

**Queries** (read operations):
- Fetch data for display
- Return: DTOs or view models
- Examples: `GetCustomersQuery`, `GetSalesAnalyticsQuery`

### Request Flow
```
Controller → MediatR → ValidationBehavior → Handler → Repository → Database
                           ↓
                    FluentValidation
                    (throws if invalid)
```

### Example Command
```csharp
public record CreateCustomerCommand(
    string Name,
    string Phone,
    string Email,
    string Address
) : IRequest<Guid>;

public class CreateCustomerHandler : IRequestHandler<CreateCustomerCommand, Guid>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUser;

    public async Task<Guid> Handle(CreateCustomerCommand request, CancellationToken ct)
    {
        var customer = new Customer
        {
            TenantId = _currentUser.TenantId!.Value, // Set automatically
            Name = request.Name,
            Phone = request.Phone,
            Email = request.Email,
            Address = request.Address
        };

        _context.Customers.Add(customer);
        await _context.SaveChangesAsync(ct);

        return customer.Id;
    }
}
```

## Pricing Engine

### Curtain Pricing Formula

```
Input:
- Width (cm)
- Height (cm)
- Product (with PricePerSqM, LaborCost)
- Quantity
- InstallationFee
- ProfitMarginPercent

Calculation:
1. squareMeters = (width × height) / 10,000
2. materialCost = squareMeters × product.PricePerSqM
3. laborCost = squareMeters × product.LaborCost
4. subTotal = materialCost + laborCost
5. profitAmount = subTotal × (profitMargin / 100)
6. totalPrice = subTotal + installationFee + profitAmount

Output:
- BasePrice per item
- TotalMaterialCost
- TotalLaborCost
- TotalInstallationCost
- TotalProfitAmount
- TotalPrice
- SquareMeters
```

## Database Design Highlights

### Key Relationships

```
Tenant (1) ─────< User (N)
Tenant (1) ─────< Customer (N)
Customer (1) ───< Measurement (N)
Measurement (1) ─< MeasurementRoom (N)
MeasurementRoom (1) ─< MeasurementWindow (N)
Measurement (1) ─< Quotation (N)
Quotation (1) ──< QuotationItem (N)
Quotation (1) ──< Order (N)
Order (1) ──────< OrderLine (N)
Order (1) ──────< OrderStatusHistory (N)
Order (1) ──────< ProductionJob (N)
Order (1) ──────< InstallationSchedule (N)
Order (1) ──────< Invoice (N)
Invoice (1) ────< Payment (N)
```

### Entity Lifecycle Example (Order Workflow)

```
1. Customer requests measurement
   → Create Customer
   → Create Measurement with Rooms and Windows

2. Generate quotation from measurement
   → Create Quotation
   → Create QuotationItems (auto-priced using pricing engine)
   → Status: Draft → Sent

3. Customer accepts quotation
   → Update Quotation.Status = Accepted
   → Generate Order from Quotation
   → Create OrderLines from QuotationItems

4. Order enters production
   → Create ProductionJob
   → Update Order.Status = Production
   → Record OrderStatusHistory

5. Production completes
   → Update ProductionJob.Status = Completed
   → Update Order.Status = Ready

6. Schedule installation
   → Create InstallationSchedule
   → Assign Installer

7. Installation completes
   → Update InstallationSchedule.Status = Completed
   → Update Order.Status = Completed

8. Generate invoice
   → Create Invoice
   → Customer makes payment
   → Create Payment record
   → Update Invoice.PaidAmount
```

## API Design

### RESTful Conventions

| Method | Path                          | Description                      |
|--------|-------------------------------|----------------------------------|
| POST   | /api/auth/register            | Register tenant                  |
| POST   | /api/auth/login               | Login and get JWT                |
| GET    | /api/customers                | List customers                   |
| POST   | /api/customers                | Create customer                  |
| GET    | /api/customers/{id}           | Get customer by ID               |
| GET    | /api/customers/{id}/timeline  | Get customer interaction history |
| POST   | /api/quotations/from-measurement | Generate quotation            |
| POST   | /api/orders/from-quotation    | Convert quotation to order       |
| PUT    | /api/orders/{id}/status       | Update order status              |

### Response Formats

**Success (200 OK)**:
```json
{
  "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "name": "Acme Customer"
}
```

**Error (400 Bad Request)**:
```json
{
  "errors": {
    "Name": ["Name is required"],
    "Email": ["Email is not valid"]
  }
}
```

**Unauthorized (401)**:
```json
{
  "error": "Invalid credentials"
}
```

**Forbidden (403)**:
```json
{
  "error": "Tenant context is not available."
}
```

## Middleware Pipeline

```
Request
  ↓
UseExceptionHandler (Global error handling)
  ↓
UseHttpsRedirection
  ↓
UseCors (AllowFrontend policy)
  ↓
UseAuthentication (JWT validation)
  ↓
UseAuthorization (Role-based access)
  ↓
UseMiddleware<TenantContextMiddleware> (Tenant validation)
  ↓
MapControllers (Route to endpoints)
  ↓
Response
```

## Caching Strategy

### Redis Cache Usage
- **User sessions**: Cache current user context
- **Product catalog**: Cache frequently accessed products
- **Tenant settings**: Cache system settings per tenant
- **Reporting data**: Cache dashboard analytics (with TTL)

### Cache Keys Pattern
```
tenant:{tenantId}:products
tenant:{tenantId}:settings
user:{userId}:context
dashboard:{tenantId}:{date}
```

## File Storage (S3)

### Bucket Structure
```
curtain-saas/
├── tenants/
│   ├── {tenantId}/
│   │   ├── measurements/
│   │   │   ├── {measurementId}/
│   │   │   │   ├── room1.jpg
│   │   │   │   └── window1.jpg
│   │   ├── documents/
│   │   │   └── invoice-{orderId}.pdf
│   │   └── reports/
│   │       └── sales-report-2024.xlsx
```

### File Upload Flow
1. Client uploads file to API
2. API generates unique filename
3. API uploads to S3 bucket
4. API saves `StoredFile` entity with URL
5. Return file URL to client

## Performance Considerations

### Database Optimization
- **Indexes**: Add indexes on TenantId, foreign keys, frequently queried fields
- **Pagination**: Use Skip/Take for large result sets
- **Projections**: Use Select() to fetch only required fields
- **Eager Loading**: Use Include() to avoid N+1 queries

### Caching
- Cache product catalog (low update frequency)
- Cache tenant settings (low update frequency)
- Cache dashboard analytics with 5-minute TTL

### Async/Await
- All database operations are async
- All external service calls are async

## Security Considerations

### OWASP Top 10 Mitigations

1. **Injection**: Parameterized queries via EF Core
2. **Broken Authentication**: JWT with expiration, BCrypt password hashing
3. **Sensitive Data Exposure**: HTTPS only, JWT signing key in secrets
4. **XML External Entities (XXE)**: Not applicable (JSON API)
5. **Broken Access Control**: Tenant isolation via query filters, role-based auth
6. **Security Misconfiguration**: Environment-specific configs, secrets management
7. **Cross-Site Scripting (XSS)**: Frontend input sanitization (to be implemented)
8. **Insecure Deserialization**: JSON.NET with safe settings
9. **Using Components with Known Vulnerabilities**: Regular NuGet/npm updates
10. **Insufficient Logging & Monitoring**: Audit logs for all entity changes

### Additional Security Measures
- Rate limiting (to be implemented with AspNetCoreRateLimit)
- Request size limits
- CORS restricted to frontend origin
- No sensitive data in logs
- Regular security audits

## Deployment Architecture (Production)

```
┌──────────────────────────────────────────────────────────┐
│                    Load Balancer                          │
│                  (Azure Load Balancer)                    │
└───────────────────┬──────────────────────────────────────┘
                    │
    ┌───────────────┼───────────────┐
    │               │               │
┌───▼───┐       ┌───▼───┐       ┌───▼───┐
│ API 1 │       │ API 2 │       │ API 3 │
│ .NET  │       │ .NET  │       │ .NET  │
└───┬───┘       └───┬───┘       └───┬───┘
    │               │               │
    └───────────────┼───────────────┘
                    │
    ┌───────────────┼───────────────┐
    │               │               │
┌───▼──────────┐ ┌──▼──────────┐ ┌─▼────────────┐
│  PostgreSQL  │ │    Redis    │ │  Azure Blob  │
│   (Primary)  │ │   (Cache)   │ │   Storage    │
│              │ │             │ │   (Files)    │
└──────────────┘ └─────────────┘ └──────────────┘
```

## Monitoring & Observability

### Key Metrics
- Request latency (p50, p95, p99)
- Error rate (4xx, 5xx)
- Database connection pool usage
- Cache hit ratio
- Active tenants
- Orders per hour
- File storage usage

### Logging Strategy
- **Structured logging** with Serilog (to be implemented)
- **Log levels**: Error, Warning, Information, Debug
- **Centralized logs**: Application Insights or ELK stack
- **Correlation IDs**: Track requests across services

### Health Checks (to be implemented)
- `/health` endpoint
- Database connectivity
- Redis connectivity
- S3 connectivity

## Future Enhancements

### Phase 2 (Planned)
- [ ] Real-time notifications with SignalR
- [ ] Advanced reporting with Power BI integration
- [ ] Mobile app (React Native)
- [ ] Email notification service
- [ ] SMS confirmation for installations
- [ ] Payment gateway integration (Stripe/PayPal)
- [ ] Multi-language support (i18n)
- [ ] Advanced inventory forecasting
- [ ] Supplier management module
- [ ] Production workflow automation

### Phase 3 (Planned)
- [ ] AI-powered demand forecasting
- [ ] Computer vision for automatic measurement from photos
- [ ] Customer self-service portal
- [ ] Multi-warehouse support
- [ ] Advanced analytics with ML insights

---

**Document Version**: 1.0
**Last Updated**: 2024
