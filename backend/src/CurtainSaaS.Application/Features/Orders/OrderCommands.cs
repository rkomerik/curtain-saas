using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Orders;

public sealed class OrderDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public Guid? MeasurementId { get; set; }
    public Guid? QuotationId { get; set; }
    public decimal TotalPrice { get; set; }
    public OrderStatus Status { get; set; }
    public DateTime CreatedAtUtc { get; set; }
}

public sealed record GetOrdersQuery() : IRequest<IReadOnlyList<OrderDto>>;

public sealed class GetOrdersQueryHandler : IRequestHandler<GetOrdersQuery, IReadOnlyList<OrderDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetOrdersQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<OrderDto>> Handle(GetOrdersQuery request, CancellationToken cancellationToken)
    {
        return await _dbContext.Orders
            .AsNoTracking()
            .OrderByDescending(x => x.CreatedAtUtc)
            .Select(x => new OrderDto
            {
                Id = x.Id,
                CustomerId = x.CustomerId,
                MeasurementId = x.MeasurementId,
                QuotationId = x.QuotationId,
                TotalPrice = x.TotalPrice,
                Status = x.Status,
                CreatedAtUtc = x.CreatedAtUtc
            })
            .ToListAsync(cancellationToken);
    }
}

public sealed record ConvertQuotationToOrderCommand(Guid QuotationId) : IRequest<Guid>;

public sealed class ConvertQuotationToOrderCommandValidator : AbstractValidator<ConvertQuotationToOrderCommand>
{
    public ConvertQuotationToOrderCommandValidator()
    {
        RuleFor(x => x.QuotationId).NotEmpty();
    }
}

public sealed class ConvertQuotationToOrderCommandHandler : IRequestHandler<ConvertQuotationToOrderCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public ConvertQuotationToOrderCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(ConvertQuotationToOrderCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var quotation = await _dbContext.Quotations
            .Include(x => x.Items)
            .FirstOrDefaultAsync(x => x.Id == request.QuotationId, cancellationToken);

        if (quotation is null)
        {
            throw new InvalidOperationException("Quotation not found.");
        }

        if (quotation.Status == QuotationStatus.ConvertedToOrder)
        {
            throw new InvalidOperationException("Quotation already converted.");
        }

        var order = new Order
        {
            TenantId = _currentUser.TenantId.Value,
            CustomerId = quotation.CustomerId,
            MeasurementId = quotation.MeasurementId,
            QuotationId = quotation.Id,
            TotalPrice = quotation.TotalAmount,
            Status = OrderStatus.Confirmed,
            Lines = quotation.Items.Select(item => new OrderLine
            {
                TenantId = _currentUser.TenantId.Value,
                ProductId = item.ProductId,
                Description = item.Description,
                Quantity = item.AreaSquareMeter,
                UnitPrice = item.TotalPrice,
                TotalPrice = item.TotalPrice
            }).ToList(),
            StatusHistory = new List<OrderStatusHistory>
            {
                new()
                {
                    TenantId = _currentUser.TenantId.Value,
                    OldStatus = null,
                    NewStatus = OrderStatus.Confirmed,
                    ChangedByUserId = _currentUser.UserId,
                    ChangedAtUtc = DateTime.UtcNow
                }
            }
        };

        quotation.Status = QuotationStatus.ConvertedToOrder;

        _dbContext.Orders.Add(order);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return order.Id;
    }
}

public sealed record UpdateOrderStatusCommand(Guid OrderId, OrderStatus NewStatus) : IRequest;

public sealed class UpdateOrderStatusCommandValidator : AbstractValidator<UpdateOrderStatusCommand>
{
    public UpdateOrderStatusCommandValidator()
    {
        RuleFor(x => x.OrderId).NotEmpty();
    }
}

public sealed class UpdateOrderStatusCommandHandler : IRequestHandler<UpdateOrderStatusCommand>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public UpdateOrderStatusCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task Handle(UpdateOrderStatusCommand request, CancellationToken cancellationToken)
    {
        var order = await _dbContext.Orders
            .FirstOrDefaultAsync(x => x.Id == request.OrderId, cancellationToken);

        if (order is null)
        {
            throw new InvalidOperationException("Order not found.");
        }

        var oldStatus = order.Status;
        order.Status = request.NewStatus;

        _dbContext.OrderStatusHistory.Add(new OrderStatusHistory
        {
            TenantId = order.TenantId,
            OrderId = order.Id,
            OldStatus = oldStatus,
            NewStatus = request.NewStatus,
            ChangedByUserId = _currentUser.UserId,
            ChangedAtUtc = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
