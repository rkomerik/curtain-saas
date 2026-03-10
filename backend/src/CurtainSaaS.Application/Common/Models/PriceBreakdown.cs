namespace CurtainSaaS.Application.Common.Models;

public class PriceBreakdown
{
    public decimal AreaSquareMeter { get; set; }
    public decimal ProductCost { get; set; }
    public decimal LaborCost { get; set; }
    public decimal AccessoriesCost { get; set; }
    public decimal InstallationCost { get; set; }
    public decimal ProfitMarginAmount { get; set; }
    public decimal TotalPrice { get; set; }
}
