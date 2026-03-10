using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class Measurement : TenantEntity
{
    public Guid CustomerId { get; set; }

    public Customer? Customer { get; set; }

    public DateTime MeasurementDateUtc { get; set; } = DateTime.UtcNow;

    public string? Notes { get; set; }

    public string? PhotoUrl { get; set; }

    public ICollection<MeasurementRoom> Rooms { get; set; } = new List<MeasurementRoom>();
}
