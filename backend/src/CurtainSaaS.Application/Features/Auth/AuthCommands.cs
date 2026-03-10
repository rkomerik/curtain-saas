using BCrypt.Net;
using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Application.Common.Models;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Auth;

public sealed record LoginCommand(string Email, string Password) : IRequest<AuthResponse>;

public sealed class LoginCommandValidator : AbstractValidator<LoginCommand>
{
    public LoginCommandValidator()
    {
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Password).NotEmpty().MinimumLength(6);
    }
}

public sealed class LoginCommandHandler : IRequestHandler<LoginCommand, AuthResponse>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly IJwtTokenService _jwtTokenService;

    public LoginCommandHandler(IApplicationDbContext dbContext, IJwtTokenService jwtTokenService)
    {
        _dbContext = dbContext;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<AuthResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await _dbContext.Users
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(x => x.Email == request.Email, cancellationToken);

        if (user is null || !user.IsActive || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedAccessException("Invalid credentials.");
        }

        var token = _jwtTokenService.GenerateToken(user);

        return new AuthResponse
        {
            Token = token,
            UserId = user.Id,
            TenantId = user.TenantId,
            Role = user.Role.ToString(),
            FullName = user.FullName
        };
    }
}

public sealed record RegisterTenantOwnerCommand(
    string TenantName,
    string Subdomain,
    string FullName,
    string Email,
    string Phone,
    string Password) : IRequest<AuthResponse>;

public sealed class RegisterTenantOwnerCommandValidator : AbstractValidator<RegisterTenantOwnerCommand>
{
    public RegisterTenantOwnerCommandValidator()
    {
        RuleFor(x => x.TenantName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Subdomain).NotEmpty().MaximumLength(80);
        RuleFor(x => x.FullName).NotEmpty().MaximumLength(200);
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
        RuleFor(x => x.Password).NotEmpty().MinimumLength(8);
    }
}

public sealed class RegisterTenantOwnerCommandHandler : IRequestHandler<RegisterTenantOwnerCommand, AuthResponse>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly IJwtTokenService _jwtTokenService;

    public RegisterTenantOwnerCommandHandler(IApplicationDbContext dbContext, IJwtTokenService jwtTokenService)
    {
        _dbContext = dbContext;
        _jwtTokenService = jwtTokenService;
    }

    public async Task<AuthResponse> Handle(RegisterTenantOwnerCommand request, CancellationToken cancellationToken)
    {
        var tenantExists = await _dbContext.Tenants
            .IgnoreQueryFilters()
            .AnyAsync(x => x.Subdomain == request.Subdomain, cancellationToken);

        if (tenantExists)
        {
            throw new InvalidOperationException("Subdomain is already in use.");
        }

        var emailExists = await _dbContext.Users
            .IgnoreQueryFilters()
            .AnyAsync(x => x.Email == request.Email, cancellationToken);

        if (emailExists)
        {
            throw new InvalidOperationException("Email is already in use.");
        }

        var tenant = new Tenant
        {
            Name = request.TenantName,
            Subdomain = request.Subdomain,
            PlanName = "starter",
            IsActive = true
        };

        var user = new User
        {
            TenantId = tenant.Id,
            FullName = request.FullName,
            Email = request.Email,
            Phone = request.Phone,
            Role = UserRole.Owner,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            IsActive = true
        };

        _dbContext.Tenants.Add(tenant);
        _dbContext.Users.Add(user);

        await _dbContext.SaveChangesAsync(cancellationToken);

        return new AuthResponse
        {
            Token = _jwtTokenService.GenerateToken(user),
            UserId = user.Id,
            TenantId = user.TenantId,
            Role = user.Role.ToString(),
            FullName = user.FullName
        };
    }
}
