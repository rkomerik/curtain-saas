using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Infrastructure.Persistence;

public class ApplicationDbContext : DbContext, IApplicationDbContext
{
    private readonly ICurrentUserService _currentUserService;
    private readonly IDateTimeProvider _dateTimeProvider;

    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options,
        ICurrentUserService currentUserService,
        IDateTimeProvider dateTimeProvider)
        : base(options)
    {
        _currentUserService = currentUserService;
        _dateTimeProvider = dateTimeProvider;
    }

    public Guid? CurrentTenantId => _currentUserService.TenantId;

    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductAccessory> ProductAccessories => Set<ProductAccessory>();
    public DbSet<Measurement> Measurements => Set<Measurement>();
    public DbSet<MeasurementRoom> MeasurementRooms => Set<MeasurementRoom>();
    public DbSet<MeasurementWindow> MeasurementWindows => Set<MeasurementWindow>();
    public DbSet<Quotation> Quotations => Set<Quotation>();
    public DbSet<QuotationItem> QuotationItems => Set<QuotationItem>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderLine> OrderLines => Set<OrderLine>();
    public DbSet<OrderStatusHistory> OrderStatusHistory => Set<OrderStatusHistory>();
    public DbSet<ProductionJob> ProductionJobs => Set<ProductionJob>();
    public DbSet<InstallationSchedule> InstallationSchedules => Set<InstallationSchedule>();
    public DbSet<InventoryItem> InventoryItems => Set<InventoryItem>();
    public DbSet<InventoryTransaction> InventoryTransactions => Set<InventoryTransaction>();
    public DbSet<Invoice> Invoices => Set<Invoice>();
    public DbSet<Payment> Payments => Set<Payment>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<StoredFile> StoredFiles => Set<StoredFile>();
    public DbSet<SystemSetting> SystemSettings => Set<SystemSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        ConfigureRelationships(modelBuilder);
        ConfigureTenantFilters(modelBuilder);
        ConfigureIndexes(modelBuilder);
        ConfigureDecimalPrecision(modelBuilder);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        ApplyAuditInformation();
        ApplyTenantGuardrails();
        AddAuditLogs();

        return base.SaveChangesAsync(cancellationToken);
    }

    private void ConfigureRelationships(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ProductAccessory>()
            .HasOne(x => x.Product)
            .WithMany(x => x.Accessories)
            .HasForeignKey(x => x.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<MeasurementRoom>()
            .HasOne(x => x.Measurement)
            .WithMany(x => x.Rooms)
            .HasForeignKey(x => x.MeasurementId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<MeasurementWindow>()
            .HasOne(x => x.MeasurementRoom)
            .WithMany(x => x.Windows)
            .HasForeignKey(x => x.MeasurementRoomId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<QuotationItem>()
            .HasOne(x => x.Quotation)
            .WithMany(x => x.Items)
            .HasForeignKey(x => x.QuotationId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OrderLine>()
            .HasOne(x => x.Order)
            .WithMany(x => x.Lines)
            .HasForeignKey(x => x.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OrderStatusHistory>()
            .HasOne(x => x.Order)
            .WithMany(x => x.StatusHistory)
            .HasForeignKey(x => x.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<ProductionJob>()
            .HasOne(x => x.Order)
            .WithMany()
            .HasForeignKey(x => x.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<InstallationSchedule>()
            .HasOne(x => x.Order)
            .WithMany()
            .HasForeignKey(x => x.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<InstallationSchedule>()
            .HasOne(x => x.InstallerUser)
            .WithMany()
            .HasForeignKey(x => x.InstallerUserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<InventoryTransaction>()
            .HasOne(x => x.InventoryItem)
            .WithMany(x => x.Transactions)
            .HasForeignKey(x => x.InventoryItemId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<Invoice>()
            .HasOne(x => x.Customer)
            .WithMany(x => x.Invoices)
            .HasForeignKey(x => x.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Invoice>()
            .HasOne(x => x.Order)
            .WithMany()
            .HasForeignKey(x => x.OrderId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Payment>()
            .HasOne(x => x.Invoice)
            .WithMany(x => x.Payments)
            .HasForeignKey(x => x.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<User>()
            .HasOne(x => x.Tenant)
            .WithMany(x => x.Users)
            .HasForeignKey(x => x.TenantId)
            .OnDelete(DeleteBehavior.Cascade);
    }

    private void ConfigureTenantFilters(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<User>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<Customer>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<Product>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<ProductAccessory>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<Measurement>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<MeasurementRoom>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<MeasurementWindow>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<Quotation>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<QuotationItem>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<Order>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<OrderLine>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<OrderStatusHistory>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<ProductionJob>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<InstallationSchedule>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<InventoryItem>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<InventoryTransaction>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<Invoice>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<Payment>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<AuditLog>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<Notification>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<StoredFile>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
        modelBuilder.Entity<SystemSetting>().HasQueryFilter(x => !CurrentTenantId.HasValue || x.TenantId == CurrentTenantId.Value);
    }

    private static void ConfigureIndexes(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Tenant>()
            .HasIndex(x => x.Subdomain)
            .IsUnique();

        modelBuilder.Entity<User>()
            .HasIndex(x => new { x.TenantId, x.Email })
            .IsUnique();

        modelBuilder.Entity<Customer>()
            .HasIndex(x => new { x.TenantId, x.Phone });

        modelBuilder.Entity<Product>()
            .HasIndex(x => new { x.TenantId, x.Name });

        modelBuilder.Entity<Invoice>()
            .HasIndex(x => new { x.TenantId, x.InvoiceNumber })
            .IsUnique();
    }

    private static void ConfigureDecimalPrecision(ModelBuilder modelBuilder)
    {
        var decimalProperties = modelBuilder.Model
            .GetEntityTypes()
            .SelectMany(t => t.GetProperties())
            .Where(p => p.ClrType == typeof(decimal) || p.ClrType == typeof(decimal?));

        foreach (var property in decimalProperties)
        {
            property.SetPrecision(18);
            property.SetScale(2);
        }

        modelBuilder.Entity<MeasurementWindow>().Property(x => x.WidthCm).HasPrecision(18, 2);
        modelBuilder.Entity<MeasurementWindow>().Property(x => x.HeightCm).HasPrecision(18, 2);
        modelBuilder.Entity<QuotationItem>().Property(x => x.AreaSquareMeter).HasPrecision(18, 4);
    }

    private void ApplyAuditInformation()
    {
        var now = _dateTimeProvider.UtcNow;

        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAtUtc = now;
            }

            if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAtUtc = now;
            }
        }
    }

    private void ApplyTenantGuardrails()
    {
        foreach (var entry in ChangeTracker.Entries<ITenantEntity>())
        {
            if (entry.State == EntityState.Added && entry.Entity.TenantId == Guid.Empty && CurrentTenantId.HasValue)
            {
                entry.Entity.TenantId = CurrentTenantId.Value;
            }

            if (CurrentTenantId.HasValue
                && entry.State is EntityState.Added or EntityState.Modified or EntityState.Deleted
                && entry.Entity.TenantId != Guid.Empty
                && entry.Entity.TenantId != CurrentTenantId.Value)
            {
                throw new UnauthorizedAccessException("Tenant isolation violation.");
            }
        }
    }

    private void AddAuditLogs()
    {
        if (!CurrentTenantId.HasValue)
        {
            return;
        }

        var changedEntries = ChangeTracker.Entries()
            .Where(entry =>
                entry.Entity is ITenantEntity
                && entry.Entity is not AuditLog
                && entry.State is EntityState.Added or EntityState.Modified or EntityState.Deleted)
            .ToList();

        foreach (var changedEntry in changedEntries)
        {
            var tenantEntity = (ITenantEntity)changedEntry.Entity;

            AuditLogs.Add(new AuditLog
            {
                TenantId = tenantEntity.TenantId == Guid.Empty ? CurrentTenantId.Value : tenantEntity.TenantId,
                UserId = _currentUserService.UserId,
                Action = changedEntry.State.ToString(),
                EntityName = changedEntry.Entity.GetType().Name,
                EntityId = changedEntry.Entity is BaseEntity baseEntity ? baseEntity.Id : null,
                Metadata = string.Join(",", changedEntry.Properties.Where(p => p.IsModified).Select(p => p.Metadata.Name)),
                TimestampUtc = _dateTimeProvider.UtcNow
            });
        }
    }
}
