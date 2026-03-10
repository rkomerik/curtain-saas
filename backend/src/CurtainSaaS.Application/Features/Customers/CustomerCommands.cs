using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Customers;

public sealed class CustomerDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string Address { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public string? Location { get; set; }
}

public sealed record CustomerTimelineItemDto(DateTime DateUtc, string Type, string Description, decimal? Amount);

public sealed record GetCustomersQuery() : IRequest<IReadOnlyList<CustomerDto>>;

public sealed class GetCustomersQueryHandler : IRequestHandler<GetCustomersQuery, IReadOnlyList<CustomerDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetCustomersQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<CustomerDto>> Handle(GetCustomersQuery request, CancellationToken cancellationToken)
    {
        return await _dbContext.Customers
            .AsNoTracking()
            .OrderByDescending(x => x.CreatedAtUtc)
            .Select(x => new CustomerDto
            {
                Id = x.Id,
                Name = x.Name,
                Phone = x.Phone,
                Email = x.Email,
                Address = x.Address,
                Notes = x.Notes,
                Location = x.Location
            })
            .ToListAsync(cancellationToken);
    }
}

public sealed record GetCustomerTimelineQuery(Guid CustomerId) : IRequest<IReadOnlyList<CustomerTimelineItemDto>>;

public sealed class GetCustomerTimelineQueryHandler : IRequestHandler<GetCustomerTimelineQuery, IReadOnlyList<CustomerTimelineItemDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetCustomerTimelineQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<CustomerTimelineItemDto>> Handle(GetCustomerTimelineQuery request, CancellationToken cancellationToken)
    {
        var measurementItems = await _dbContext.Measurements
            .AsNoTracking()
            .Where(x => x.CustomerId == request.CustomerId)
            .Select(x => new CustomerTimelineItemDto(
                x.MeasurementDateUtc,
                "Measurement",
                $"Measurement recorded with {x.Rooms.Count} rooms",
                null))
            .ToListAsync(cancellationToken);

        var orderItems = await _dbContext.Orders
            .AsNoTracking()
            .Where(x => x.CustomerId == request.CustomerId)
            .Select(x => new CustomerTimelineItemDto(
                x.CreatedAtUtc,
                "Order",
                $"Order status: {x.Status}",
                x.TotalPrice))
            .ToListAsync(cancellationToken);

        var paymentItems = await _dbContext.Payments
            .AsNoTracking()
            .Where(x => x.Invoice != null && x.Invoice.CustomerId == request.CustomerId)
            .Select(x => new CustomerTimelineItemDto(
                x.PaidAtUtc,
                "Payment",
                $"Payment via {x.Method}",
                x.Amount))
            .ToListAsync(cancellationToken);

        return measurementItems
            .Concat(orderItems)
            .Concat(paymentItems)
            .OrderByDescending(x => x.DateUtc)
            .ToList();
    }
}

public sealed record CreateCustomerCommand(
    string Name,
    string Phone,
    string? Email,
    string Address,
    string? Notes,
    string? Location,
    decimal? Latitude,
    decimal? Longitude) : IRequest<Guid>;

public sealed class CreateCustomerCommandValidator : AbstractValidator<CreateCustomerCommand>
{
    public CreateCustomerCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Phone).NotEmpty().MaximumLength(20);
        RuleFor(x => x.Address).NotEmpty().MaximumLength(500);
        RuleFor(x => x.Email).EmailAddress().When(x => !string.IsNullOrWhiteSpace(x.Email));
    }
}

public sealed class CreateCustomerCommandHandler : IRequestHandler<CreateCustomerCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public CreateCustomerCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateCustomerCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var customer = new Customer
        {
            TenantId = _currentUser.TenantId.Value,
            Name = request.Name,
            Phone = request.Phone,
            Email = request.Email,
            Address = request.Address,
            Notes = request.Notes,
            Location = request.Location,
            Latitude = request.Latitude,
            Longitude = request.Longitude
        };

        _dbContext.Customers.Add(customer);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return customer.Id;
    }
}
