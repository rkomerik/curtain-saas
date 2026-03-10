using CurtainSaaS.Application.Common.Models;

namespace CurtainSaaS.Application.Common.Interfaces;

public interface IPricingEngine
{
    PriceBreakdown Calculate(PriceCalculationRequest request);
}
