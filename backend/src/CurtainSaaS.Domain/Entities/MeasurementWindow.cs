using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Enums;

namespace CurtainSaaS.Domain.Entities;

public class MeasurementWindow : TenantEntity
{
    public Guid MeasurementRoomId { get; set; }

    public MeasurementRoom? MeasurementRoom { get; set; }

    public string Name { get; set; } = string.Empty;

    public decimal WidthCm { get; set; }

    public decimal HeightCm { get; set; }

    public ProductType ProductType { get; set; }

    public string? Notes { get; set; }
}
