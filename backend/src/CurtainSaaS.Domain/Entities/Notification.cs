using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class Notification : TenantEntity
{
    public Guid? UserId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Message { get; set; } = string.Empty;

    public bool IsRead { get; set; }

    public DateTime SentAtUtc { get; set; } = DateTime.UtcNow;
}
