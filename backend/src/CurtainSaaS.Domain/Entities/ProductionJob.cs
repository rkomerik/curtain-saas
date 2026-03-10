using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Enums;

namespace CurtainSaaS.Domain.Entities;

public class ProductionJob : TenantEntity
{
    public Guid OrderId { get; set; }

    public Order? Order { get; set; }

    public ProductionStatus Status { get; set; } = ProductionStatus.Waiting;

    public DateTime? PlannedStartDateUtc { get; set; }

    public DateTime? PlannedEndDateUtc { get; set; }

    public DateTime? StartedAtUtc { get; set; }

    public DateTime? CompletedAtUtc { get; set; }

    public string? Notes { get; set; }
}
