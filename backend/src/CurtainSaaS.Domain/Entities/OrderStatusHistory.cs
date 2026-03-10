using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Enums;

namespace CurtainSaaS.Domain.Entities;

public class OrderStatusHistory : TenantEntity
{
    public Guid OrderId { get; set; }

    public Order? Order { get; set; }

    public OrderStatus? OldStatus { get; set; }

    public OrderStatus NewStatus { get; set; }

    public DateTime ChangedAtUtc { get; set; } = DateTime.UtcNow;

    public Guid? ChangedByUserId { get; set; }
}
