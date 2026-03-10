using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class InventoryItem : TenantEntity
{
    public string Name { get; set; } = string.Empty;

    public string Category { get; set; } = string.Empty;

    public string Unit { get; set; } = "meter";

    public decimal QuantityOnHand { get; set; }

    public decimal ReorderLevel { get; set; }

    public decimal UnitCost { get; set; }

    public ICollection<InventoryTransaction> Transactions { get; set; } = new List<InventoryTransaction>();
}
