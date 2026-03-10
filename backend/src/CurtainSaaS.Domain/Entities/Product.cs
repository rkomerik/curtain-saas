using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Enums;

namespace CurtainSaaS.Domain.Entities;

public class Product : TenantEntity
{
    public string Name { get; set; } = string.Empty;

    public ProductType ProductType { get; set; }

    public decimal PricePerSquareMeter { get; set; }

    public decimal LaborCostPerSquareMeter { get; set; }

    public decimal MinimumWidthCm { get; set; }

    public decimal MinimumHeightCm { get; set; }

    public ICollection<ProductAccessory> Accessories { get; set; } = new List<ProductAccessory>();
}
