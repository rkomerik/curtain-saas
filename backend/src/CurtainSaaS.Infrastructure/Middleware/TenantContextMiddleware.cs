using CurtainSaaS.Application.Common.Interfaces;
using Microsoft.AspNetCore.Http;

namespace CurtainSaaS.Infrastructure.Middleware;

public class TenantContextMiddleware
{
    private readonly RequestDelegate _next;

    public TenantContextMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context, ICurrentUserService currentUserService)
    {
        if (currentUserService.IsAuthenticated && !currentUserService.TenantId.HasValue)
        {
            context.Response.StatusCode = 403;
            await context.Response.WriteAsJsonAsync(new { error = "Tenant context is not available." });
            return;
        }

        await _next(context);
    }
}
