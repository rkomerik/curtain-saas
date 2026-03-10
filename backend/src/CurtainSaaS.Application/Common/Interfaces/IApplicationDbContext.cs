using CurtainSaaS.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<Tenant> Tenants { get; }
    DbSet<User> Users { get; }
    DbSet<Customer> Customers { get; }
    DbSet<Product> Products { get; }
    DbSet<ProductAccessory> ProductAccessories { get; }
    DbSet<Measurement> Measurements { get; }
    DbSet<MeasurementRoom> MeasurementRooms { get; }
    DbSet<MeasurementWindow> MeasurementWindows { get; }
    DbSet<Quotation> Quotations { get; }
    DbSet<QuotationItem> QuotationItems { get; }
    DbSet<Order> Orders { get; }
    DbSet<OrderLine> OrderLines { get; }
    DbSet<OrderStatusHistory> OrderStatusHistory { get; }
    DbSet<ProductionJob> ProductionJobs { get; }
    DbSet<InstallationSchedule> InstallationSchedules { get; }
    DbSet<InventoryItem> InventoryItems { get; }
    DbSet<InventoryTransaction> InventoryTransactions { get; }
    DbSet<Invoice> Invoices { get; }
    DbSet<Payment> Payments { get; }
    DbSet<AuditLog> AuditLogs { get; }
    DbSet<Notification> Notifications { get; }
    DbSet<StoredFile> StoredFiles { get; }
    DbSet<SystemSetting> SystemSettings { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
