using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Measurements;

public sealed class MeasurementWindowInput
{
    public string Name { get; set; } = string.Empty;
    public decimal WidthCm { get; set; }
    public decimal HeightCm { get; set; }
    public ProductType ProductType { get; set; }
    public string? Notes { get; set; }
}

public sealed class MeasurementRoomInput
{
    public string Name { get; set; } = string.Empty;
    public List<MeasurementWindowInput> Windows { get; set; } = new();
}

public sealed record CreateMeasurementCommand(
    Guid CustomerId,
    string? Notes,
    string? PhotoUrl,
    List<MeasurementRoomInput> Rooms) : IRequest<Guid>;

public sealed class CreateMeasurementCommandValidator : AbstractValidator<CreateMeasurementCommand>
{
    public CreateMeasurementCommandValidator()
    {
        RuleFor(x => x.CustomerId).NotEmpty();
        RuleFor(x => x.Rooms).NotEmpty();
        RuleForEach(x => x.Rooms).ChildRules(room =>
        {
            room.RuleFor(x => x.Name).NotEmpty();
            room.RuleFor(x => x.Windows).NotEmpty();
            room.RuleForEach(x => x.Windows).ChildRules(window =>
            {
                window.RuleFor(x => x.Name).NotEmpty();
                window.RuleFor(x => x.WidthCm).GreaterThan(0);
                window.RuleFor(x => x.HeightCm).GreaterThan(0);
            });
        });
    }
}

public sealed class CreateMeasurementCommandHandler : IRequestHandler<CreateMeasurementCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public CreateMeasurementCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateMeasurementCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var customerExists = await _dbContext.Customers
            .AnyAsync(x => x.Id == request.CustomerId, cancellationToken);

        if (!customerExists)
        {
            throw new InvalidOperationException("Customer not found.");
        }

        var measurement = new Measurement
        {
            TenantId = _currentUser.TenantId.Value,
            CustomerId = request.CustomerId,
            Notes = request.Notes,
            PhotoUrl = request.PhotoUrl,
            Rooms = request.Rooms.Select(room => new MeasurementRoom
            {
                TenantId = _currentUser.TenantId.Value,
                Name = room.Name,
                Windows = room.Windows.Select(window => new MeasurementWindow
                {
                    TenantId = _currentUser.TenantId.Value,
                    Name = window.Name,
                    WidthCm = window.WidthCm,
                    HeightCm = window.HeightCm,
                    ProductType = window.ProductType,
                    Notes = window.Notes
                }).ToList()
            }).ToList()
        };

        _dbContext.Measurements.Add(measurement);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return measurement.Id;
    }
}

public sealed class MeasurementSummaryDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public DateTime MeasurementDateUtc { get; set; }
    public string? Notes { get; set; }
    public int RoomCount { get; set; }
    public int WindowCount { get; set; }
    public string? PhotoUrl { get; set; }
}

public sealed record GetMeasurementsByCustomerQuery(Guid CustomerId) : IRequest<IReadOnlyList<MeasurementSummaryDto>>;

public sealed class GetMeasurementsByCustomerQueryHandler : IRequestHandler<GetMeasurementsByCustomerQuery, IReadOnlyList<MeasurementSummaryDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetMeasurementsByCustomerQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<MeasurementSummaryDto>> Handle(GetMeasurementsByCustomerQuery request, CancellationToken cancellationToken)
    {
        return await _dbContext.Measurements
            .AsNoTracking()
            .Where(x => x.CustomerId == request.CustomerId)
            .OrderByDescending(x => x.MeasurementDateUtc)
            .Select(x => new MeasurementSummaryDto
            {
                Id = x.Id,
                CustomerId = x.CustomerId,
                MeasurementDateUtc = x.MeasurementDateUtc,
                Notes = x.Notes,
                RoomCount = x.Rooms.Count,
                WindowCount = x.Rooms.SelectMany(r => r.Windows).Count(),
                PhotoUrl = x.PhotoUrl
            })
            .ToListAsync(cancellationToken);
    }
}
