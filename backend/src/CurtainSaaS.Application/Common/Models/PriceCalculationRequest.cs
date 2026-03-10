namespace CurtainSaaS.Application.Common.Models;

public class PriceCalculationRequest
{
    public decimal WidthCm { get; set; }
    public decimal HeightCm { get; set; }
    public decimal UnitPricePerSquareMeter { get; set; }
    public decimal LaborCostPerSquareMeter { get; set; }
    public decimal AccessoriesCost { get; set; }
    public decimal InstallationCost { get; set; }
    public decimal ProfitMarginPercentage { get; set; }
}
