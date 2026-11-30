# Entity Relationship Diagram

## Database Schema Overview

This document provides a visual and textual representation of the database schema for the Curtain SaaS application.

## Core Entities Diagram

```
┌─────────────────┐
│     Tenant      │
│─────────────────│
│ Id (PK)         │
│ Name            │
│ IsActive        │
│ Subscription    │
│ CreatedAt       │
└────────┬────────┘
         │ 1:N
         ├──────────────────────────────────┐
         │                                  │
         │                                  │
┌────────▼──────────┐              ┌────────▼────────┐
│       User        │              │    Customer     │
│───────────────────│              │─────────────────│
│ Id (PK)           │              │ Id (PK)         │
│ TenantId (FK)     │              │ TenantId (FK)   │
│ Email             │              │ Name            │
│ PasswordHash      │              │ Phone           │
│ FullName          │              │ Email           │
│ Role (Enum)       │              │ Address         │
│ IsActive          │              │ Location        │
│ CreatedAt         │              │ CreatedAt       │
└───────────────────┘              └────────┬────────┘
                                            │ 1:N
                                   ┌────────▼───────────┐
                                   │   Measurement      │
                                   │────────────────────│
                                   │ Id (PK)            │
                                   │ TenantId (FK)      │
                                   │ CustomerId (FK)    │
                                   │ MeasurementDate    │
                                   │ Notes              │
                                   │ CreatedAt          │
                                   └────┬───────────────┘
                                        │ 1:N
                        ┌───────────────┼────────────────┐
                        │               │                │
              ┌─────────▼────────┐  ┌──▼───────────────┐│
              │ MeasurementRoom  │  │ Quotation        ││
              │──────────────────│  │──────────────────││
              │ Id (PK)          │  │ Id (PK)          ││
              │ MeasurementId(FK)│  │ TenantId (FK)    ││
              │ RoomName         │  │ MeasurementId(FK)││
              │ Notes            │  │ Status (Enum)    ││
              └────┬─────────────┘  │ TotalAmount      ││
                   │ 1:N            │ ValidUntil       ││
         ┌─────────▼──────────┐    │ CreatedAt        ││
         │ MeasurementWindow  │    └────┬─────────────┘│
         │────────────────────│         │ 1:N          │
         │ Id (PK)            │         │              │
         │ RoomId (FK)        │  ┌──────▼───────┐     │
         │ Width              │  │QuotationItem │     │
         │ Height             │  │──────────────│     │
         │ ProductId (FK)     │  │ Id (PK)      │     │
         │ Quantity           │  │ QuotationId  │     │
         └────────────────────┘  │ ProductId(FK)│     │
                                 │ Width        │     │
┌─────────────────┐              │ Height       │     │
│    Product      │              │ Quantity     │     │
│─────────────────│              │ UnitPrice    │     │
│ Id (PK)         │              │ TotalPrice   │     │
│ TenantId (FK)   │              └──────────────┘     │
│ Type (Enum)     │                                   │ 1:N
│ Name            │                          ┌────────▼────────┐
│ PricePerSqM     │                          │     Order       │
│ LaborCost       │                          │─────────────────│
│ MinWidth        │                          │ Id (PK)         │
│ MinHeight       │                          │ TenantId (FK)   │
│ Description     │                          │ CustomerId (FK) │
└─────────────────┘                          │ QuotationId (FK)│
                                             │ OrderNumber     │
                                             │ Status (Enum)   │
                                             │ TotalAmount     │
                                             │ CreatedAt       │
                                             └────┬────────────┘
                                                  │ 1:N
                           ┌──────────────────────┼─────────────────┐
                           │                      │                 │
                  ┌────────▼─────────┐   ┌────────▼──────┐  ┌──────▼────────────┐
                  │   OrderLine      │   │ProductionJob  │  │InstallationSchedule│
                  │──────────────────│   │───────────────│  │───────────────────│
                  │ Id (PK)          │   │ Id (PK)       │  │ Id (PK)           │
                  │ OrderId (FK)     │   │ TenantId (FK) │  │ TenantId (FK)     │
                  │ ProductId (FK)   │   │ OrderId (FK)  │  │ OrderId (FK)      │
                  │ Width            │   │ Status (Enum) │  │ ScheduledDate     │
                  │ Height           │   │ StartDate     │  │ InstallerId (FK)  │
                  │ Quantity         │   │ EndDate       │  │ Status            │
                  │ UnitPrice        │   │ Notes         │  │ CustomerAddress   │
                  │ TotalPrice       │   └───────────────┘  │ Notes             │
                  └──────────────────┘                      └───────────────────┘
                           │ 1:1
                  ┌────────▼──────────────┐
                  │OrderStatusHistory     │
                  │───────────────────────│
                  │ Id (PK)               │
                  │ OrderId (FK)          │
                  │ Status (Enum)         │
                  │ ChangedDate           │
                  │ ChangedByUserId (FK)  │
                  │ Notes                 │
                  └───────────────────────┘
                           │
                  ┌────────┴──────────┐
                  │                   │
         ┌────────▼─────────┐  ┌──────▼─────────┐
         │   Invoice        │  │   Payment      │
         │──────────────────│  │────────────────│
         │ Id (PK)          │  │ Id (PK)        │
         │ TenantId (FK)    │  │ TenantId (FK)  │
         │ OrderId (FK)     │  │ InvoiceId (FK) │
         │ InvoiceNumber    │  │ Amount         │
         │ TotalAmount      │  │ PaymentDate    │
         │ PaidAmount       │  │ PaymentMethod  │
         │ Status (Enum)    │  │ Reference      │
         │ DueDate          │  │ Notes          │
         │ CreatedAt        │  └────────────────┘
         └──────────────────┘

┌────────────────────┐
│  InventoryItem     │
│────────────────────│
│ Id (PK)            │
│ TenantId (FK)      │
│ Name               │
│ SKU                │
│ Quantity           │
│ UnitPrice          │
│ MinStockLevel      │
│ CreatedAt          │
└────────┬───────────┘
         │ 1:N
┌────────▼────────────────┐
│ InventoryTransaction    │
│─────────────────────────│
│ Id (PK)                 │
│ InventoryItemId (FK)    │
│ Type (Enum)             │
│ Quantity                │
│ Reference               │
│ Notes                   │
│ CreatedAt               │
└─────────────────────────┘

┌─────────────────┐
│   AuditLog      │
│─────────────────│
│ Id (PK)         │
│ TenantId (FK)   │
│ UserId (FK)     │
│ Action          │
│ EntityName      │
│ EntityId        │
│ Changes (JSON)  │
│ Timestamp       │
└─────────────────┘

┌─────────────────┐
│ Notification    │
│─────────────────│
│ Id (PK)         │
│ UserId (FK)     │
│ Message         │
│ IsRead          │
│ CreatedAt       │
└─────────────────┘

┌─────────────────┐
│  StoredFile     │
│─────────────────│
│ Id (PK)         │
│ TenantId (FK)   │
│ FileName        │
│ FileUrl         │
│ ContentType     │
│ FileSize        │
│ CreatedAt       │
└─────────────────┘

┌─────────────────┐
│ SystemSetting   │
│─────────────────│
│ Id (PK)         │
│ TenantId (FK)?  │
│ Key             │
│ Value           │
│ Description     │
│ UpdatedAt       │
└─────────────────┘
```

## Entity Descriptions

### Core Business Entities

#### Tenant
The root entity for multi-tenancy. All tenant-scoped entities have a TenantId foreign key.
- **Primary Key**: Id (Guid)
- **Relationships**: One-to-Many with all tenant-scoped entities

#### User
System users with role-based permissions.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant
- **Roles**: Owner, Manager, Sales, ProductionStaff, Installer

#### Customer
End customers who purchase curtain products.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant
- **Relationships**: One-to-Many with Measurement, Order

### Workflow Entities

#### Measurement
Captures room and window measurements at customer location.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant, CustomerId → Customer
- **Relationships**: 
  - One-to-Many with MeasurementRoom
  - One-to-Many with Quotation

#### MeasurementRoom
Individual rooms within a measurement.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: MeasurementId → Measurement
- **Relationships**: One-to-Many with MeasurementWindow

#### MeasurementWindow
Individual windows with dimensions.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: RoomId → MeasurementRoom, ProductId → Product

#### Quotation
Price quote generated from measurement.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant, MeasurementId → Measurement
- **Status**: Draft, Sent, Accepted, Rejected, Expired
- **Relationships**: 
  - One-to-Many with QuotationItem
  - One-to-One with Order (when converted)

#### QuotationItem
Line items in a quotation.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: QuotationId → Quotation, ProductId → Product

#### Order
Confirmed order from accepted quotation.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant, CustomerId → Customer, QuotationId → Quotation
- **Status**: Draft, Quotation, Confirmed, Production, Ready, Installation, Completed, Cancelled
- **Relationships**:
  - One-to-Many with OrderLine
  - One-to-Many with OrderStatusHistory
  - One-to-One with ProductionJob
  - One-to-One with InstallationSchedule
  - One-to-One with Invoice

#### OrderLine
Individual product lines in an order.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: OrderId → Order, ProductId → Product

#### OrderStatusHistory
Audit trail of order status changes.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: OrderId → Order, ChangedByUserId → User

### Production & Installation

#### ProductionJob
Production job for manufacturing curtains.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant, OrderId → Order
- **Status**: Pending, InProgress, Completed, OnHold

#### InstallationSchedule
Scheduled installation appointment.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant, OrderId → Order, InstallerId → User

### Product & Inventory

#### Product
Curtain products catalog.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant
- **Types**: Tulle, RollerBlind, ZebraBlind, Curtain, PleatedBlind, VenetianBlind

#### InventoryItem
Inventory stock items.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant
- **Relationships**: One-to-Many with InventoryTransaction

#### InventoryTransaction
Stock movements (in, out, usage, adjustment).
- **Primary Key**: Id (Guid)
- **Foreign Keys**: InventoryItemId → InventoryItem
- **Types**: StockIn, StockOut, ProductionUsage, Adjustment

### Financial

#### Invoice
Financial invoice for an order.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant, OrderId → Order
- **Status**: Pending, Paid, Overdue, Cancelled
- **Relationships**: One-to-Many with Payment

#### Payment
Payment record against an invoice.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant, InvoiceId → Invoice

### System

#### AuditLog
System-wide audit trail of all entity changes.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant, UserId → User
- **Stores**: Action, EntityName, EntityId, Changes (JSON)

#### Notification
User notifications.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: UserId → User

#### StoredFile
File metadata for S3-stored files.
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant

#### SystemSetting
Configurable system settings (global or tenant-specific).
- **Primary Key**: Id (Guid)
- **Foreign Keys**: TenantId → Tenant (nullable for global settings)

## Indexes (Recommended)

```sql
-- Tenant isolation
CREATE INDEX IX_Users_TenantId ON Users(TenantId);
CREATE INDEX IX_Customers_TenantId ON Customers(TenantId);
CREATE INDEX IX_Orders_TenantId ON Orders(TenantId);
-- ... (all tenant-scoped entities)

-- Frequently queried fields
CREATE INDEX IX_Customers_Email ON Customers(Email);
CREATE INDEX IX_Orders_CustomerId ON Orders(CustomerId);
CREATE INDEX IX_Orders_Status ON Orders(Status);
CREATE INDEX IX_Orders_CreatedAt ON Orders(CreatedAt);
CREATE INDEX IX_Quotations_MeasurementId ON Quotations(MeasurementId);
CREATE INDEX IX_Measurements_CustomerId ON Measurements(CustomerId);
CREATE INDEX IX_ProductionJobs_OrderId ON ProductionJobs(OrderId);
CREATE INDEX IX_InstallationSchedules_OrderId ON InstallationSchedules(OrderId);
CREATE INDEX IX_Invoices_OrderId ON Invoices(OrderId);
CREATE INDEX IX_Payments_InvoiceId ON Payments(InvoiceId);
```

## Data Flow Example

```
1. Customer requests measurement
   └─> Create Customer
       └─> Create Measurement
           └─> Create MeasurementRooms
               └─> Create MeasurementWindows

2. Generate quotation from measurement
   └─> Create Quotation
       └─> Create QuotationItems (auto-priced)
       └─> Update Status: Draft → Sent

3. Customer accepts quotation
   └─> Update Quotation.Status = Accepted
       └─> Create Order from Quotation
           └─> Create OrderLines from QuotationItems
           └─> Create OrderStatusHistory (Draft)

4. Order enters production
   └─> Create ProductionJob
       └─> Update Order.Status = Production
       └─> Create OrderStatusHistory (Production)

5. Production completes
   └─> Update ProductionJob.Status = Completed
       └─> Update Order.Status = Ready
       └─> Create OrderStatusHistory (Ready)

6. Schedule installation
   └─> Create InstallationSchedule
       └─> Update Order.Status = Installation
       └─> Create OrderStatusHistory (Installation)

7. Installation completes
   └─> Update InstallationSchedule.Status = Completed
       └─> Update Order.Status = Completed
       └─> Create OrderStatusHistory (Completed)

8. Generate invoice and receive payment
   └─> Create Invoice
       └─> Customer makes payment
       └─> Create Payment
       └─> Update Invoice.PaidAmount
       └─> If fully paid: Invoice.Status = Paid
```

---

**Document Version**: 1.0  
**Last Updated**: March 2026  
**Total Entities**: 23  
**Total Enums**: 7
