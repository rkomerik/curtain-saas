using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Finance;

public sealed class InvoiceDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public Guid? OrderId { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public decimal TotalAmount { get; set; }
    public decimal PaidAmount { get; set; }
    public decimal OutstandingAmount { get; set; }
    public DateTime DueDateUtc { get; set; }
    public InvoiceStatus Status { get; set; }
}

public sealed record GetInvoicesQuery() : IRequest<IReadOnlyList<InvoiceDto>>;

public sealed class GetInvoicesQueryHandler : IRequestHandler<GetInvoicesQuery, IReadOnlyList<InvoiceDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetInvoicesQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<InvoiceDto>> Handle(GetInvoicesQuery request, CancellationToken cancellationToken)
    {
        return await _dbContext.Invoices
            .AsNoTracking()
            .OrderByDescending(x => x.CreatedAtUtc)
            .Select(x => new InvoiceDto
            {
                Id = x.Id,
                CustomerId = x.CustomerId,
                OrderId = x.OrderId,
                InvoiceNumber = x.InvoiceNumber,
                TotalAmount = x.TotalAmount,
                PaidAmount = x.PaidAmount,
                OutstandingAmount = x.TotalAmount - x.PaidAmount,
                DueDateUtc = x.DueDateUtc,
                Status = x.Status
            })
            .ToListAsync(cancellationToken);
    }
}

public sealed record CreateInvoiceCommand(Guid CustomerId, Guid? OrderId, decimal TotalAmount, DateTime DueDateUtc) : IRequest<Guid>;

public sealed class CreateInvoiceCommandValidator : AbstractValidator<CreateInvoiceCommand>
{
    public CreateInvoiceCommandValidator()
    {
        RuleFor(x => x.CustomerId).NotEmpty();
        RuleFor(x => x.TotalAmount).GreaterThan(0);
    }
}

public sealed class CreateInvoiceCommandHandler : IRequestHandler<CreateInvoiceCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public CreateInvoiceCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateInvoiceCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var customerExists = await _dbContext.Customers.AnyAsync(x => x.Id == request.CustomerId, cancellationToken);
        if (!customerExists)
        {
            throw new InvalidOperationException("Customer not found.");
        }

        var invoice = new Invoice
        {
            TenantId = _currentUser.TenantId.Value,
            CustomerId = request.CustomerId,
            OrderId = request.OrderId,
            InvoiceNumber = $"INV-{DateTime.UtcNow:yyyyMMdd}-{Random.Shared.Next(1000, 9999)}",
            TotalAmount = request.TotalAmount,
            PaidAmount = 0,
            DueDateUtc = request.DueDateUtc,
            Status = InvoiceStatus.Outstanding
        };

        _dbContext.Invoices.Add(invoice);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return invoice.Id;
    }
}

public sealed record RecordPaymentCommand(Guid InvoiceId, decimal Amount, string Method, string? ReferenceNumber) : IRequest<Guid>;

public sealed class RecordPaymentCommandValidator : AbstractValidator<RecordPaymentCommand>
{
    public RecordPaymentCommandValidator()
    {
        RuleFor(x => x.InvoiceId).NotEmpty();
        RuleFor(x => x.Amount).GreaterThan(0);
        RuleFor(x => x.Method).NotEmpty().MaximumLength(50);
    }
}

public sealed class RecordPaymentCommandHandler : IRequestHandler<RecordPaymentCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public RecordPaymentCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(RecordPaymentCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var invoice = await _dbContext.Invoices
            .FirstOrDefaultAsync(x => x.Id == request.InvoiceId, cancellationToken);

        if (invoice is null)
        {
            throw new InvalidOperationException("Invoice not found.");
        }

        var payment = new Payment
        {
            TenantId = _currentUser.TenantId.Value,
            InvoiceId = invoice.Id,
            Amount = request.Amount,
            Method = request.Method,
            ReferenceNumber = request.ReferenceNumber,
            PaidAtUtc = DateTime.UtcNow
        };

        invoice.PaidAmount += request.Amount;
        if (invoice.PaidAmount >= invoice.TotalAmount)
        {
            invoice.Status = InvoiceStatus.Paid;
        }
        else
        {
            invoice.Status = InvoiceStatus.PartiallyPaid;
        }

        _dbContext.Payments.Add(payment);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return payment.Id;
    }
}

public sealed class OutstandingBalanceDto
{
    public Guid CustomerId { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public decimal OutstandingAmount { get; set; }
}

public sealed record GetOutstandingBalancesQuery() : IRequest<IReadOnlyList<OutstandingBalanceDto>>;

public sealed class GetOutstandingBalancesQueryHandler : IRequestHandler<GetOutstandingBalancesQuery, IReadOnlyList<OutstandingBalanceDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetOutstandingBalancesQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<OutstandingBalanceDto>> Handle(GetOutstandingBalancesQuery request, CancellationToken cancellationToken)
    {
        return await _dbContext.Invoices
            .AsNoTracking()
            .Where(x => x.TotalAmount > x.PaidAmount)
            .GroupBy(x => new { x.CustomerId, x.Customer!.Name })
            .Select(g => new OutstandingBalanceDto
            {
                CustomerId = g.Key.CustomerId,
                CustomerName = g.Key.Name,
                OutstandingAmount = g.Sum(x => x.TotalAmount - x.PaidAmount)
            })
            .OrderByDescending(x => x.OutstandingAmount)
            .ToListAsync(cancellationToken);
    }
}
