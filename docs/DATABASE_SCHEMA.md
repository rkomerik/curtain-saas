# Database Schema - Entity Relationship Diagram

## Overview
This document describes the database schema for the Curtain SaaS application with detailed entity relationships and multi-tenancy implementation.

## Database Statistics
- **Total Tables**: 23
- **Tenant-Scoped Tables**: 21
- **Global Tables**: 2 (Tenant, SystemSetting)
- **Database**: PostgreSQL 16
- **ORM**: Entity Framework Core 7.0

## Multi-Tenancy Strategy
- **Pattern**: Shared Database with TenantId Column
- **Isolation**: Automatic query filtering via EF Core global filters
- **Tenant Context**: Extracted from JWT token claims

---

## Core Entities

### 1. Tenant (Root Entity)
**Purpose**: Represents a curtain store (tenant) in the system

```
┌─────────────────────────────────┐
│          Tenant                 │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + Name: string                  │
│ + SubscriptionPlan: string?     │
│ + IsActive: bool                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
       │
       │ 1:N
       ▼
┌─────────────────────────────────┐
│          User                   │
│  (Owner, Manager, Sales, etc.)  │
└─────────────────────────────────┘
```

**Relationships**:
- 1:N → User
- 1:N → Customer
- 1:N → Product
- 1:N → All tenant-scoped entities

---

### 2. User
**Purpose**: System users with role-based access

```
┌─────────────────────────────────┐
│          User                   │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + Email: string (unique)        │
│ + PasswordHash: string          │
│ + FullName: string              │
│ + Role: UserRole (enum)         │
│ + IsActive: bool                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
```

**UserRole Enum**:
- Owner (full access)
- Manager (operations)
- Sales (customer-facing)
- ProductionStaff (production only)
- Installer (installation only)

**Relationships**:
- N:1 → Tenant
- 1:N → AuditLog (user actions)
- 1:N → Notification (user notifications)
- 1:N → InstallationSchedule (as installer)

---

## Customer Management Module

### 3. Customer
**Purpose**: Store customers requesting curtain services

```
┌─────────────────────────────────┐
│         Customer                │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + Name: string                  │
│ + Phone: string                 │
│ + Email: string?                │
│ + Address: string?              │
│ + Location: string?             │
│ + Notes: string?                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
       │
       │ 1:N
       ▼
┌─────────────────────────────────┐
│       Measurement               │
└─────────────────────────────────┘
       │
       │ 1:N
       ▼
┌─────────────────────────────────┐
│         Order                   │
└─────────────────────────────────┘
```

**Relationships**:
- N:1 → Tenant
- 1:N → Measurement
- 1:N → Order

---

## Product Catalog Module

### 4. Product
**Purpose**: Curtain products with pricing information

```
┌─────────────────────────────────┐
│         Product                 │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + Type: ProductType (enum)      │
│ + Name: string                  │
│ + Description: string?          │
│ + SKU: string?                  │
│ + PricePerSqM: decimal          │
│ + LaborCost: decimal            │
│ + MinWidth: decimal?            │
│ + MaxWidth: decimal?            │
│ + MinHeight: decimal?           │
│ + MaxHeight: decimal?           │
│ + IsActive: bool                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
       │
       │ 1:N
       ▼
┌─────────────────────────────────┐
│     ProductAccessory            │
└─────────────────────────────────┘
```

**ProductType Enum**:
- Tulle
- RollerBlind
- ZebraBlind
- Curtain
- PleatedBlind
- VenetianBlind

### 5. ProductAccessory
**Purpose**: Optional accessories for products

```
┌─────────────────────────────────┐
│     ProductAccessory            │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + ProductId: Guid (FK)          │
│ + Name: string                  │
│ + Price: decimal                │
│ + IsActive: bool                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
```

**Relationships**:
- N:1 → Tenant
- N:1 → Product

---

## Measurement Module

### 6. Measurement (Aggregate Root)
**Purpose**: Customer measurement visit with multiple rooms

```
┌─────────────────────────────────┐
│       Measurement               │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + CustomerId: Guid (FK)         │
│ + Address: string               │
│ + MeasurementDate: DateTime     │
│ + PerformedBy: string           │
│ + Notes: string?                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
       │
       │ 1:N (Composition)
       ▼
┌─────────────────────────────────┐
│     MeasurementRoom             │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + MeasurementId: Guid (FK)      │
│ + RoomName: string              │
│ + Notes: string?                │
└─────────────────────────────────┘
       │
       │ 1:N (Composition)
       ▼
┌─────────────────────────────────┐
│    MeasurementWindow            │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + RoomId: Guid (FK)             │
│ + WindowName: string            │
│ + Width: decimal (cm)           │
│ + Height: decimal (cm)          │
│ + Notes: string?                │
│ + PhotoUrl: string?             │
└─────────────────────────────────┘
```

**Relationships**:
- N:1 → Tenant
- N:1 → Customer
- 1:N → MeasurementRoom (composition)
- MeasurementRoom 1:N → MeasurementWindow (composition)
- 1:N → Quotation

---

## Quotation Module

### 7. Quotation
**Purpose**: Price quotations generated from measurements

```
┌─────────────────────────────────┐
│        Quotation                │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + MeasurementId: Guid (FK)      │
│ + QuotationNumber: string       │
│ + CustomerId: Guid              │
│ + Status: QuotationStatus       │
│ + TotalAmount: decimal          │
│ + ValidUntil: DateTime?         │
│ + Notes: string?                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
       │
       │ 1:N
       ▼
┌─────────────────────────────────┐
│      QuotationItem              │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + QuotationId: Guid (FK)        │
│ + ProductId: Guid (FK)          │
│ + Description: string           │
│ + Width: decimal                │
│ + Height: decimal               │
│ + Quantity: int                 │
│ + UnitPrice: decimal            │
│ + TotalPrice: decimal           │
└─────────────────────────────────┘
```

**QuotationStatus Enum**:
- Draft
- Sent
- Accepted
- Rejected
- Expired

**Relationships**:
- N:1 → Tenant
- N:1 → Measurement
- 1:N → QuotationItem
- 1:N → Order (when accepted)

---

## Order Management Module

### 8. Order
**Purpose**: Confirmed orders from accepted quotations

```
┌─────────────────────────────────┐
│          Order                  │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + OrderNumber: string           │
│ + CustomerId: Guid (FK)         │
│ + QuotationId: Guid? (FK)       │
│ + Status: OrderStatus           │
│ + TotalAmount: decimal          │
│ + OrderDate: DateTime           │
│ + ExpectedCompletionDate: Date? │
│ + Notes: string?                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
       │
       ├─── 1:N ────▶ OrderLine
       │
       ├─── 1:N ────▶ OrderStatusHistory
       │
       ├─── 1:N ────▶ ProductionJob
       │
       ├─── 1:N ────▶ InstallationSchedule
       │
       └─── 1:N ────▶ Invoice
```

**OrderStatus Enum**:
- Draft
- Quotation
- Confirmed
- Production
- Ready
- Installation
- Completed
- Cancelled

### 9. OrderLine
```
┌─────────────────────────────────┐
│        OrderLine                │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + OrderId: Guid (FK)            │
│ + ProductId: Guid (FK)          │
│ + Description: string           │
│ + Quantity: int                 │
│ + UnitPrice: decimal            │
│ + TotalPrice: decimal           │
└─────────────────────────────────┘
```

### 10. OrderStatusHistory
```
┌─────────────────────────────────┐
│    OrderStatusHistory           │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + OrderId: Guid (FK)            │
│ + FromStatus: OrderStatus?      │
│ + ToStatus: OrderStatus         │
│ + ChangedBy: Guid               │
│ + ChangedAt: DateTime           │
│ + Notes: string?                │
└─────────────────────────────────┘
```

**Relationships**:
- N:1 → Tenant
- N:1 → Customer
- 1:N → OrderLine
- 1:N → OrderStatusHistory (audit trail)
- 1:N → ProductionJob
- 1:N → InstallationSchedule
- 1:N → Invoice

---

## Production Module

### 11. ProductionJob
**Purpose**: Track production work for orders

```
┌─────────────────────────────────┐
│      ProductionJob              │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + OrderId: Guid (FK)            │
│ + Status: ProductionStatus      │
│ + StartDate: DateTime?          │
│ + EndDate: DateTime?            │
│ + Notes: string?                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
```

**ProductionStatus Enum**:
- Pending
- InProgress
- Completed
- OnHold

**Relationships**:
- N:1 → Tenant
- N:1 → Order

---

## Installation Module

### 12. InstallationSchedule
**Purpose**: Schedule and track installations

```
┌─────────────────────────────────┐
│   InstallationSchedule          │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + OrderId: Guid (FK)            │
│ + ScheduledDate: DateTime       │
│ + InstallerId: Guid? (FK)       │
│ + CustomerAddress: string       │
│ + CustomerPhone: string         │
│ + Status: string                │
│ + Notes: string?                │
│ + CompletedAt: DateTime?        │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
```

**Relationships**:
- N:1 → Tenant
- N:1 → Order
- N:1 → User (Installer)

---

## Inventory Module

### 13. InventoryItem
**Purpose**: Track raw materials and supplies

```
┌─────────────────────────────────┐
│      InventoryItem              │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + Name: string                  │
│ + SKU: string                   │
│ + Description: string?          │
│ + Quantity: int                 │
│ + UnitPrice: decimal            │
│ + ReorderLevel: int?            │
│ + Location: string?             │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
       │
       │ 1:N
       ▼
┌─────────────────────────────────┐
│   InventoryTransaction          │
└─────────────────────────────────┘
```

### 14. InventoryTransaction
```
┌─────────────────────────────────┐
│   InventoryTransaction          │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + InventoryItemId: Guid (FK)    │
│ + Type: TransactionType         │
│ + Quantity: int                 │
│ + Notes: string?                │
│ + TransactionDate: DateTime     │
│ + CreatedAt: DateTime           │
└─────────────────────────────────┘
```

**InventoryTransactionType Enum**:
- StockIn (purchase)
- StockOut (sale)
- ProductionUsage (used in production)
- Adjustment (inventory correction)

**Relationships**:
- N:1 → Tenant
- N:1 → InventoryItem
- 1:N → InventoryTransaction

---

## Finance Module

### 15. Invoice
**Purpose**: Customer invoices for orders

```
┌─────────────────────────────────┐
│         Invoice                 │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + OrderId: Guid (FK)            │
│ + InvoiceNumber: string         │
│ + InvoiceDate: DateTime         │
│ + DueDate: DateTime             │
│ + TotalAmount: decimal          │
│ + PaidAmount: decimal           │
│ + Status: InvoiceStatus         │
│ + Notes: string?                │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
       │
       │ 1:N
       ▼
┌─────────────────────────────────┐
│         Payment                 │
└─────────────────────────────────┘
```

**InvoiceStatus Enum**:
- Pending
- Paid
- Overdue
- Cancelled

### 16. Payment
```
┌─────────────────────────────────┐
│         Payment                 │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + InvoiceId: Guid (FK)          │
│ + Amount: decimal               │
│ + PaymentDate: DateTime         │
│ + PaymentMethod: string         │
│ + Notes: string?                │
│ + CreatedAt: DateTime           │
└─────────────────────────────────┘
```

**Relationships**:
- N:1 → Tenant
- N:1 → Order
- 1:N → Payment

---

## System Modules

### 17. AuditLog
**Purpose**: Track all entity changes for compliance

```
┌─────────────────────────────────┐
│        AuditLog                 │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + UserId: Guid (FK)             │
│ + Action: string                │
│ + EntityName: string            │
│ + EntityId: Guid                │
│ + Changes: string (JSON)        │
│ + Timestamp: DateTime           │
└─────────────────────────────────┘
```

### 18. Notification
```
┌─────────────────────────────────┐
│       Notification              │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + UserId: Guid (FK)             │
│ + Message: string               │
│ + IsRead: bool                  │
│ + CreatedAt: DateTime           │
└─────────────────────────────────┘
```

### 19. StoredFile
```
┌─────────────────────────────────┐
│       StoredFile                │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid (FK)           │
│ + FileName: string              │
│ + FileUrl: string               │
│ + ContentType: string           │
│ + FileSize: long                │
│ + UploadedAt: DateTime          │
└─────────────────────────────────┘
```

### 20. SystemSetting
```
┌─────────────────────────────────┐
│      SystemSetting              │
├─────────────────────────────────┤
│ + Id: Guid (PK)                 │
│ + TenantId: Guid? (FK)          │
│ + Key: string                   │
│ + Value: string                 │
│ + Description: string?          │
│ + CreatedAt: DateTime           │
│ + UpdatedAt: DateTime           │
└─────────────────────────────────┘
```

---

## Complete Entity Relationship Map

```
┌────────────┐
│   Tenant   │ (Root)
└─────┬──────┘
      │
      ├──────── 1:N ─────▶ User
      ├──────── 1:N ─────▶ Customer ────── 1:N ─────▶ Measurement ────── 1:N ─────▶ MeasurementRoom ────── 1:N ─────▶ MeasurementWindow
      │                       │                             │
      │                       │                             │
      │                       └──────── 1:N ─────▶ Order   └──────── 1:N ─────▶ Quotation ────── 1:N ─────▶ QuotationItem
      │                                    │                                         │
      │                                    │                                         │
      │                                    ├──────── 1:N ─────▶ OrderLine           │
      │                                    ├──────── 1:N ─────▶ OrderStatusHistory  │
      │                                    ├──────── 1:N ─────▶ ProductionJob       │
      │                                    ├──────── 1:N ─────▶ InstallationSchedule │
      │                                    └──────── 1:N ─────▶ Invoice ────── 1:N ─────▶ Payment
      │
      ├──────── 1:N ─────▶ Product ────── 1:N ─────▶ ProductAccessory
      ├──────── 1:N ─────▶ InventoryItem ────── 1:N ─────▶ InventoryTransaction
      ├──────── 1:N ─────▶ AuditLog
      ├──────── 1:N ─────▶ StoredFile
      └──────── 1:N ─────▶ SystemSetting (nullable TenantId for global settings)
```

---

## Indexes for Performance

### Critical Indexes
```sql
-- Tenant isolation (used in all queries)
CREATE INDEX idx_tenantid ON [TableName] (TenantId);

-- Foreign keys
CREATE INDEX idx_customer_tenantid ON Customer (TenantId);
CREATE INDEX idx_order_customerid ON [Order] (CustomerId);
CREATE INDEX idx_measurement_customerid ON Measurement (CustomerId);

-- Status queries
CREATE INDEX idx_order_status ON [Order] (Status);
CREATE INDEX idx_quotation_status ON Quotation (Status);
CREATE INDEX idx_production_status ON ProductionJob (Status);

-- Date range queries
CREATE INDEX idx_order_date ON [Order] (OrderDate);
CREATE INDEX idx_installation_date ON InstallationSchedule (ScheduledDate);
CREATE INDEX idx_auditlog_timestamp ON AuditLog (Timestamp);
```

---

## Database Migration Command

```bash
# Generate migration
dotnet ef migrations add InitialCreate --startup-project ../CurtainSaaS.Api

# Apply to database
dotnet ef database update --startup-project ../CurtainSaaS.Api

# Rollback
dotnet ef database update PreviousMigration --startup-project ../CurtainSaaS.Api
```

---

## Security Considerations

1. **Tenant Isolation**: All queries automatically filtered by TenantId via EF Core global filters
2. **Soft Delete**: Consider adding `IsDeleted` flag instead of hard deletes
3. **Row-Level Security**: Implemented via application layer (EF Core filters)
4. **Audit Trail**: All changes logged in AuditLog table
5. **Encryption**: Sensitive data (passwords) hashed with BCrypt

---

**Schema Version**: 1.0  
**Date**: March 10, 2026  
**Total Entities**: 23  
**Migration File**: `20260310004203_InitialCreate.cs`
