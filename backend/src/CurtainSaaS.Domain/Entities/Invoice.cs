using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Enums;

namespace CurtainSaaS.Domain.Entities;

public class Invoice : TenantEntity
{
    public Guid CustomerId { get; set; }

    public Customer? Customer { get; set; }

    public Guid? OrderId { get; set; }

    public Order? Order { get; set; }

    public string InvoiceNumber { get; set; } = string.Empty;

    public decimal TotalAmount { get; set; }

    public decimal PaidAmount { get; set; }

    public DateTime DueDateUtc { get; set; }

    public InvoiceStatus Status { get; set; } = InvoiceStatus.Outstanding;

    public ICollection<Payment> Payments { get; set; } = new List<Payment>();
}
