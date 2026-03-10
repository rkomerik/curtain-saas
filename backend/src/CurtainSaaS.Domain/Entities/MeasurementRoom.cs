using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class MeasurementRoom : TenantEntity
{
    public Guid MeasurementId { get; set; }

    public Measurement? Measurement { get; set; }

    public string Name { get; set; } = string.Empty;

    public ICollection<MeasurementWindow> Windows { get; set; } = new List<MeasurementWindow>();
}
