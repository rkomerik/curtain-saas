using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Inventory;

public sealed class InventoryItemDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Unit { get; set; } = string.Empty;
    public decimal QuantityOnHand { get; set; }
    public decimal ReorderLevel { get; set; }
    public decimal UnitCost { get; set; }
}

public sealed record GetInventoryItemsQuery() : IRequest<IReadOnlyList<InventoryItemDto>>;

public sealed class GetInventoryItemsQueryHandler : IRequestHandler<GetInventoryItemsQuery, IReadOnlyList<InventoryItemDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetInventoryItemsQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<InventoryItemDto>> Handle(GetInventoryItemsQuery request, CancellationToken cancellationToken)
    {
        return await _dbContext.InventoryItems
            .AsNoTracking()
            .OrderBy(x => x.Name)
            .Select(x => new InventoryItemDto
            {
                Id = x.Id,
                Name = x.Name,
                Category = x.Category,
                Unit = x.Unit,
                QuantityOnHand = x.QuantityOnHand,
                ReorderLevel = x.ReorderLevel,
                UnitCost = x.UnitCost
            })
            .ToListAsync(cancellationToken);
    }
}

public sealed record CreateInventoryItemCommand(
    string Name,
    string Category,
    string Unit,
    decimal QuantityOnHand,
    decimal ReorderLevel,
    decimal UnitCost) : IRequest<Guid>;

public sealed class CreateInventoryItemCommandValidator : AbstractValidator<CreateInventoryItemCommand>
{
    public CreateInventoryItemCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Category).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Unit).NotEmpty().MaximumLength(20);
        RuleFor(x => x.QuantityOnHand).GreaterThanOrEqualTo(0);
        RuleFor(x => x.ReorderLevel).GreaterThanOrEqualTo(0);
        RuleFor(x => x.UnitCost).GreaterThanOrEqualTo(0);
    }
}

public sealed class CreateInventoryItemCommandHandler : IRequestHandler<CreateInventoryItemCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public CreateInventoryItemCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateInventoryItemCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var item = new InventoryItem
        {
            TenantId = _currentUser.TenantId.Value,
            Name = request.Name,
            Category = request.Category,
            Unit = request.Unit,
            QuantityOnHand = request.QuantityOnHand,
            ReorderLevel = request.ReorderLevel,
            UnitCost = request.UnitCost
        };

        _dbContext.InventoryItems.Add(item);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return item.Id;
    }
}

public sealed record RegisterInventoryTransactionCommand(
    Guid InventoryItemId,
    InventoryTransactionType TransactionType,
    decimal Quantity,
    decimal UnitCost,
    string? Reference,
    string? Notes) : IRequest<Guid>;

public sealed class RegisterInventoryTransactionCommandValidator : AbstractValidator<RegisterInventoryTransactionCommand>
{
    public RegisterInventoryTransactionCommandValidator()
    {
        RuleFor(x => x.InventoryItemId).NotEmpty();
        RuleFor(x => x.Quantity).GreaterThan(0);
        RuleFor(x => x.UnitCost).GreaterThanOrEqualTo(0);
    }
}

public sealed class RegisterInventoryTransactionCommandHandler : IRequestHandler<RegisterInventoryTransactionCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public RegisterInventoryTransactionCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(RegisterInventoryTransactionCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var item = await _dbContext.InventoryItems.FirstOrDefaultAsync(x => x.Id == request.InventoryItemId, cancellationToken);
        if (item is null)
        {
            throw new InvalidOperationException("Inventory item not found.");
        }

        var signedQuantity = request.TransactionType == InventoryTransactionType.StockIn
            ? request.Quantity
            : -request.Quantity;

        var newQuantity = item.QuantityOnHand + signedQuantity;
        if (newQuantity < 0)
        {
            throw new InvalidOperationException("Stock cannot be negative.");
        }

        item.QuantityOnHand = newQuantity;

        var transaction = new InventoryTransaction
        {
            TenantId = _currentUser.TenantId.Value,
            InventoryItemId = item.Id,
            TransactionType = request.TransactionType,
            Quantity = request.Quantity,
            UnitCost = request.UnitCost,
            Reference = request.Reference,
            Notes = request.Notes
        };

        _dbContext.InventoryTransactions.Add(transaction);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return transaction.Id;
    }
}
