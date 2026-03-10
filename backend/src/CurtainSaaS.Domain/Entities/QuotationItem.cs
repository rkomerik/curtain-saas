using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class QuotationItem : TenantEntity
{
    public Guid QuotationId { get; set; }

    public Quotation? Quotation { get; set; }

    public Guid ProductId { get; set; }

    public Product? Product { get; set; }

    public string Description { get; set; } = string.Empty;

    public decimal WidthCm { get; set; }

    public decimal HeightCm { get; set; }

    public decimal AreaSquareMeter { get; set; }

    public decimal ProductCost { get; set; }

    public decimal InstallationCost { get; set; }

    public decimal LaborCost { get; set; }

    public decimal AccessoriesCost { get; set; }

    public decimal ProfitMarginAmount { get; set; }

    public decimal TotalPrice { get; set; }
}
