using CurtainSaaS.Application.Common.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Reporting;

public sealed class TopProductDto
{
    public string ProductName { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
}

public sealed class InstallerPerformanceDto
{
    public Guid InstallerUserId { get; set; }
    public string InstallerName { get; set; } = string.Empty;
    public int CompletedInstallations { get; set; }
}

public sealed class DashboardReportDto
{
    public decimal DailySales { get; set; }
    public decimal MonthlyRevenue { get; set; }
    public decimal OutstandingBalance { get; set; }
    public decimal EstimatedProfit { get; set; }
    public IReadOnlyList<TopProductDto> TopSellingProducts { get; set; } = Array.Empty<TopProductDto>();
    public IReadOnlyList<InstallerPerformanceDto> InstallerPerformance { get; set; } = Array.Empty<InstallerPerformanceDto>();
}

public sealed record GetDashboardReportQuery() : IRequest<DashboardReportDto>;

public sealed class GetDashboardReportQueryHandler : IRequestHandler<GetDashboardReportQuery, DashboardReportDto>
{
    private readonly IApplicationDbContext _dbContext;

    public GetDashboardReportQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<DashboardReportDto> Handle(GetDashboardReportQuery request, CancellationToken cancellationToken)
    {
        var utcNow = DateTime.UtcNow;
        var dayStart = utcNow.Date;
        var monthStart = new DateTime(utcNow.Year, utcNow.Month, 1);

        var dailySales = await _dbContext.Orders
            .AsNoTracking()
            .Where(x => x.CreatedAtUtc >= dayStart)
            .SumAsync(x => (decimal?)x.TotalPrice, cancellationToken) ?? 0m;

        var monthlyRevenue = await _dbContext.Orders
            .AsNoTracking()
            .Where(x => x.CreatedAtUtc >= monthStart)
            .SumAsync(x => (decimal?)x.TotalPrice, cancellationToken) ?? 0m;

        var outstandingBalance = await _dbContext.Invoices
            .AsNoTracking()
            .Where(x => x.TotalAmount > x.PaidAmount)
            .SumAsync(x => (decimal?)(x.TotalAmount - x.PaidAmount), cancellationToken) ?? 0m;

        var estimatedProfit = await _dbContext.Quotations
            .AsNoTracking()
            .Where(x => x.CreatedAtUtc >= monthStart)
            .SumAsync(x => (decimal?)x.ProfitMarginAmount, cancellationToken) ?? 0m;

        var topProducts = await _dbContext.OrderLines
            .AsNoTracking()
            .GroupBy(x => x.Product!.Name)
            .Select(g => new TopProductDto
            {
                ProductName = g.Key,
                Revenue = g.Sum(x => x.TotalPrice)
            })
            .OrderByDescending(x => x.Revenue)
            .Take(5)
            .ToListAsync(cancellationToken);

        var installerPerformance = await _dbContext.InstallationSchedules
            .AsNoTracking()
            .Where(x => x.IsCompleted)
            .GroupBy(x => new { x.InstallerUserId, x.InstallerUser!.FullName })
            .Select(g => new InstallerPerformanceDto
            {
                InstallerUserId = g.Key.InstallerUserId,
                InstallerName = g.Key.FullName,
                CompletedInstallations = g.Count()
            })
            .OrderByDescending(x => x.CompletedInstallations)
            .Take(10)
            .ToListAsync(cancellationToken);

        return new DashboardReportDto
        {
            DailySales = dailySales,
            MonthlyRevenue = monthlyRevenue,
            OutstandingBalance = outstandingBalance,
            EstimatedProfit = estimatedProfit,
            TopSellingProducts = topProducts,
            InstallerPerformance = installerPerformance
        };
    }
}
