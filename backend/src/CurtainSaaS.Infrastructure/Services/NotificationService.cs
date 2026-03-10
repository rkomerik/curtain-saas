using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;

namespace CurtainSaaS.Infrastructure.Services;

public class NotificationService : INotificationService
{
    private readonly IApplicationDbContext _dbContext;

    public NotificationService(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task SendAsync(Guid tenantId, Guid? userId, string title, string message, CancellationToken cancellationToken)
    {
        _dbContext.Notifications.Add(new Notification
        {
            TenantId = tenantId,
            UserId = userId,
            Title = title,
            Message = message,
            IsRead = false,
            SentAtUtc = DateTime.UtcNow
        });

        await _dbContext.SaveChangesAsync(cancellationToken);
    }
}
