using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Enums;

namespace CurtainSaaS.Domain.Entities;

public class InventoryTransaction : TenantEntity
{
    public Guid InventoryItemId { get; set; }

    public InventoryItem? InventoryItem { get; set; }

    public InventoryTransactionType TransactionType { get; set; }

    public decimal Quantity { get; set; }

    public decimal UnitCost { get; set; }

    public DateTime TransactionDateUtc { get; set; } = DateTime.UtcNow;

    public string? Reference { get; set; }

    public string? Notes { get; set; }
}
