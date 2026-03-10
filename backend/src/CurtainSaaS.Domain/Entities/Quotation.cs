using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Enums;

namespace CurtainSaaS.Domain.Entities;

public class Quotation : TenantEntity
{
    public Guid CustomerId { get; set; }

    public Customer? Customer { get; set; }

    public Guid? MeasurementId { get; set; }

    public Measurement? Measurement { get; set; }

    public QuotationStatus Status { get; set; } = QuotationStatus.Draft;

    public DateTime ValidUntilUtc { get; set; }

    public decimal SubTotal { get; set; }

    public decimal InstallationCost { get; set; }

    public decimal LaborCost { get; set; }

    public decimal AccessoriesCost { get; set; }

    public decimal ProfitMarginAmount { get; set; }

    public decimal TotalAmount { get; set; }

    public ICollection<QuotationItem> Items { get; set; } = new List<QuotationItem>();
}
