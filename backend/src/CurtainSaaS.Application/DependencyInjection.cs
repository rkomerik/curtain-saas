using CurtainSaaS.Application.Common.Behaviors;
using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Application.Common.Pricing;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;

namespace CurtainSaaS.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = typeof(DependencyInjection).Assembly;

        services.AddValidatorsFromAssembly(assembly);
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(assembly));

        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));
        services.AddSingleton<IPricingEngine, CurtainPricingEngine>();

        return services;
    }
}
