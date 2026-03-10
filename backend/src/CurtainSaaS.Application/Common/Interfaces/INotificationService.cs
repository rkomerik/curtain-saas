namespace CurtainSaaS.Application.Common.Interfaces;

public interface INotificationService
{
    Task SendAsync(Guid tenantId, Guid? userId, string title, string message, CancellationToken cancellationToken);
}
