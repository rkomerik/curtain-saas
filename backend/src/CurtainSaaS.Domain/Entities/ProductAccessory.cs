using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class ProductAccessory : TenantEntity
{
    public Guid ProductId { get; set; }

    public Product? Product { get; set; }

    public string Name { get; set; } = string.Empty;

    public decimal Cost { get; set; }
}
