using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Installations;

public sealed class InstallationScheduleDto
{
    public Guid Id { get; set; }
    public Guid OrderId { get; set; }
    public Guid InstallerUserId { get; set; }
    public string InstallerName { get; set; } = string.Empty;
    public string CustomerAddress { get; set; } = string.Empty;
    public DateTime InstallationDateUtc { get; set; }
    public bool IsCompleted { get; set; }
}

public sealed record GetInstallationsQuery(DateTime? FromUtc, DateTime? ToUtc) : IRequest<IReadOnlyList<InstallationScheduleDto>>;

public sealed class GetInstallationsQueryHandler : IRequestHandler<GetInstallationsQuery, IReadOnlyList<InstallationScheduleDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetInstallationsQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<InstallationScheduleDto>> Handle(GetInstallationsQuery request, CancellationToken cancellationToken)
    {
        var from = request.FromUtc ?? DateTime.UtcNow.Date.AddDays(-30);
        var to = request.ToUtc ?? DateTime.UtcNow.Date.AddDays(30);

        return await _dbContext.InstallationSchedules
            .AsNoTracking()
            .Where(x => x.InstallationDateUtc >= from && x.InstallationDateUtc <= to)
            .OrderBy(x => x.InstallationDateUtc)
            .Select(x => new InstallationScheduleDto
            {
                Id = x.Id,
                OrderId = x.OrderId,
                InstallerUserId = x.InstallerUserId,
                InstallerName = x.InstallerUser != null ? x.InstallerUser.FullName : string.Empty,
                CustomerAddress = x.CustomerAddress,
                InstallationDateUtc = x.InstallationDateUtc,
                IsCompleted = x.IsCompleted
            })
            .ToListAsync(cancellationToken);
    }
}

public sealed record ScheduleInstallationCommand(
    Guid OrderId,
    Guid InstallerUserId,
    DateTime InstallationDateUtc,
    string CustomerAddress,
    string? Notes) : IRequest<Guid>;

public sealed class ScheduleInstallationCommandValidator : AbstractValidator<ScheduleInstallationCommand>
{
    public ScheduleInstallationCommandValidator()
    {
        RuleFor(x => x.OrderId).NotEmpty();
        RuleFor(x => x.InstallerUserId).NotEmpty();
        RuleFor(x => x.CustomerAddress).NotEmpty().MaximumLength(500);
    }
}

public sealed class ScheduleInstallationCommandHandler : IRequestHandler<ScheduleInstallationCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public ScheduleInstallationCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(ScheduleInstallationCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var order = await _dbContext.Orders.FirstOrDefaultAsync(x => x.Id == request.OrderId, cancellationToken);
        if (order is null)
        {
            throw new InvalidOperationException("Order not found.");
        }

        var installerExists = await _dbContext.Users.AnyAsync(x => x.Id == request.InstallerUserId && x.Role == UserRole.Installer, cancellationToken);
        if (!installerExists)
        {
            throw new InvalidOperationException("Installer user not found.");
        }

        var schedule = new InstallationSchedule
        {
            TenantId = _currentUser.TenantId.Value,
            OrderId = request.OrderId,
            InstallerUserId = request.InstallerUserId,
            InstallationDateUtc = request.InstallationDateUtc,
            CustomerAddress = request.CustomerAddress,
            Notes = request.Notes,
            IsCompleted = false
        };

        var oldStatus = order.Status;
        order.Status = OrderStatus.Installation;

        _dbContext.InstallationSchedules.Add(schedule);
        _dbContext.OrderStatusHistory.Add(new OrderStatusHistory
        {
            TenantId = order.TenantId,
            OrderId = order.Id,
            OldStatus = oldStatus,
            NewStatus = OrderStatus.Installation,
            ChangedByUserId = _currentUser.UserId,
            ChangedAtUtc = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);

        return schedule.Id;
    }
}

public sealed record CompleteInstallationCommand(Guid InstallationScheduleId) : IRequest;

public sealed class CompleteInstallationCommandHandler : IRequestHandler<CompleteInstallationCommand>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public CompleteInstallationCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task Handle(CompleteInstallationCommand request, CancellationToken cancellationToken)
    {
        var schedule = await _dbContext.InstallationSchedules
            .FirstOrDefaultAsync(x => x.Id == request.InstallationScheduleId, cancellationToken);

        if (schedule is null)
        {
            throw new InvalidOperationException("Installation schedule not found.");
        }

        schedule.IsCompleted = true;

        var order = await _dbContext.Orders.FirstOrDefaultAsync(x => x.Id == schedule.OrderId, cancellationToken);
        if (order is not null)
        {
            var oldStatus = order.Status;
            order.Status = OrderStatus.Completed;

            _dbContext.OrderStatusHistory.Add(new OrderStatusHistory
            {
                TenantId = order.TenantId,
                OrderId = order.Id,
                OldStatus = oldStatus,
                NewStatus = OrderStatus.Completed,
                ChangedByUserId = _currentUser.UserId,
                ChangedAtUtc = DateTime.UtcNow
            });
        }

        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
