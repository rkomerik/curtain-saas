using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Application.Common.Models;

namespace CurtainSaaS.Application.Common.Pricing;

public class CurtainPricingEngine : IPricingEngine
{
    public PriceBreakdown Calculate(PriceCalculationRequest request)
    {
        var areaSquareMeter = Math.Round((request.WidthCm * request.HeightCm) / 10000m, 4);
        var productCost = Math.Round(areaSquareMeter * request.UnitPricePerSquareMeter, 2);
        var laborCost = Math.Round(areaSquareMeter * request.LaborCostPerSquareMeter, 2);
        var installationCost = Math.Round(request.InstallationCost, 2);
        var accessoriesCost = Math.Round(request.AccessoriesCost, 2);

        var baseTotal = productCost + laborCost + installationCost + accessoriesCost;
        var profitMarginAmount = Math.Round(baseTotal * (request.ProfitMarginPercentage / 100m), 2);
        var totalPrice = Math.Round(baseTotal + profitMarginAmount, 2);

        return new PriceBreakdown
        {
            AreaSquareMeter = areaSquareMeter,
            ProductCost = productCost,
            LaborCost = laborCost,
            InstallationCost = installationCost,
            AccessoriesCost = accessoriesCost,
            ProfitMarginAmount = profitMarginAmount,
            TotalPrice = totalPrice
        };
    }
}
