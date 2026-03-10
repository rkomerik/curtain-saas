using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class Payment : TenantEntity
{
    public Guid InvoiceId { get; set; }

    public Invoice? Invoice { get; set; }

    public decimal Amount { get; set; }

    public DateTime PaidAtUtc { get; set; } = DateTime.UtcNow;

    public string Method { get; set; } = "cash";

    public string? ReferenceNumber { get; set; }
}
