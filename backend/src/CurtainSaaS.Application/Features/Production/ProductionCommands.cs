using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Production;

public sealed class ProductionOrderDto
{
    public Guid OrderId { get; set; }
    public Guid CustomerId { get; set; }
    public decimal TotalPrice { get; set; }
    public OrderStatus OrderStatus { get; set; }
}

public sealed class ProductionDashboardDto
{
    public IReadOnlyList<ProductionOrderDto> WaitingForProduction { get; set; } = Array.Empty<ProductionOrderDto>();
    public IReadOnlyList<ProductionOrderDto> InProduction { get; set; } = Array.Empty<ProductionOrderDto>();
    public IReadOnlyList<ProductionOrderDto> CompletedProduction { get; set; } = Array.Empty<ProductionOrderDto>();
}

public sealed record GetProductionDashboardQuery() : IRequest<ProductionDashboardDto>;

public sealed class GetProductionDashboardQueryHandler : IRequestHandler<GetProductionDashboardQuery, ProductionDashboardDto>
{
    private readonly IApplicationDbContext _dbContext;

    public GetProductionDashboardQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<ProductionDashboardDto> Handle(GetProductionDashboardQuery request, CancellationToken cancellationToken)
    {
        var orderDtos = await _dbContext.Orders
            .AsNoTracking()
            .Select(x => new ProductionOrderDto
            {
                OrderId = x.Id,
                CustomerId = x.CustomerId,
                TotalPrice = x.TotalPrice,
                OrderStatus = x.Status
            })
            .ToListAsync(cancellationToken);

        return new ProductionDashboardDto
        {
            WaitingForProduction = orderDtos.Where(x => x.OrderStatus == OrderStatus.Confirmed).ToList(),
            InProduction = orderDtos.Where(x => x.OrderStatus == OrderStatus.Production).ToList(),
            CompletedProduction = orderDtos.Where(x => x.OrderStatus == OrderStatus.Ready || x.OrderStatus == OrderStatus.Installation || x.OrderStatus == OrderStatus.Completed).ToList()
        };
    }
}

public sealed record StartProductionCommand(Guid OrderId, DateTime? PlannedEndDateUtc) : IRequest<Guid>;

public sealed class StartProductionCommandHandler : IRequestHandler<StartProductionCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public StartProductionCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(StartProductionCommand request, CancellationToken cancellationToken)
    {
        var order = await _dbContext.Orders.FirstOrDefaultAsync(x => x.Id == request.OrderId, cancellationToken);
        if (order is null)
        {
            throw new InvalidOperationException("Order not found.");
        }

        var productionJob = new ProductionJob
        {
            TenantId = order.TenantId,
            OrderId = order.Id,
            Status = ProductionStatus.InProgress,
            PlannedStartDateUtc = DateTime.UtcNow,
            PlannedEndDateUtc = request.PlannedEndDateUtc,
            StartedAtUtc = DateTime.UtcNow
        };

        order.Status = OrderStatus.Production;

        _dbContext.ProductionJobs.Add(productionJob);
        _dbContext.OrderStatusHistory.Add(new OrderStatusHistory
        {
            TenantId = order.TenantId,
            OrderId = order.Id,
            OldStatus = OrderStatus.Confirmed,
            NewStatus = OrderStatus.Production,
            ChangedByUserId = _currentUser.UserId,
            ChangedAtUtc = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        return productionJob.Id;
    }
}

public sealed record CompleteProductionCommand(Guid OrderId) : IRequest;

public sealed class CompleteProductionCommandHandler : IRequestHandler<CompleteProductionCommand>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public CompleteProductionCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task Handle(CompleteProductionCommand request, CancellationToken cancellationToken)
    {
        var order = await _dbContext.Orders.FirstOrDefaultAsync(x => x.Id == request.OrderId, cancellationToken);
        if (order is null)
        {
            throw new InvalidOperationException("Order not found.");
        }

        var job = await _dbContext.ProductionJobs
            .Where(x => x.OrderId == request.OrderId)
            .OrderByDescending(x => x.CreatedAtUtc)
            .FirstOrDefaultAsync(cancellationToken);

        if (job is null)
        {
            throw new InvalidOperationException("Production job not found.");
        }

        job.Status = ProductionStatus.Completed;
        job.CompletedAtUtc = DateTime.UtcNow;

        var oldStatus = order.Status;
        order.Status = OrderStatus.Ready;

        _dbContext.OrderStatusHistory.Add(new OrderStatusHistory
        {
            TenantId = order.TenantId,
            OrderId = order.Id,
            OldStatus = oldStatus,
            NewStatus = OrderStatus.Ready,
            ChangedByUserId = _currentUser.UserId,
            ChangedAtUtc = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
