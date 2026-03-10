using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Products;

public sealed class ProductAccessoryDto
{
    public string Name { get; set; } = string.Empty;
    public decimal Cost { get; set; }
}

public sealed class ProductDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public ProductType ProductType { get; set; }
    public decimal PricePerSquareMeter { get; set; }
    public decimal LaborCostPerSquareMeter { get; set; }
    public decimal MinimumWidthCm { get; set; }
    public decimal MinimumHeightCm { get; set; }
    public IReadOnlyList<ProductAccessoryDto> Accessories { get; set; } = Array.Empty<ProductAccessoryDto>();
}

public sealed record GetProductsQuery() : IRequest<IReadOnlyList<ProductDto>>;

public sealed class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, IReadOnlyList<ProductDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetProductsQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<ProductDto>> Handle(GetProductsQuery request, CancellationToken cancellationToken)
    {
        return await _dbContext.Products
            .AsNoTracking()
            .Include(x => x.Accessories)
            .OrderBy(x => x.Name)
            .Select(x => new ProductDto
            {
                Id = x.Id,
                Name = x.Name,
                ProductType = x.ProductType,
                PricePerSquareMeter = x.PricePerSquareMeter,
                LaborCostPerSquareMeter = x.LaborCostPerSquareMeter,
                MinimumWidthCm = x.MinimumWidthCm,
                MinimumHeightCm = x.MinimumHeightCm,
                Accessories = x.Accessories
                    .Select(a => new ProductAccessoryDto
                    {
                        Name = a.Name,
                        Cost = a.Cost
                    })
                    .ToList()
            })
            .ToListAsync(cancellationToken);
    }
}

public sealed record CreateProductAccessoryCommand(string Name, decimal Cost);

public sealed record CreateProductCommand(
    string Name,
    ProductType ProductType,
    decimal PricePerSquareMeter,
    decimal LaborCostPerSquareMeter,
    decimal MinimumWidthCm,
    decimal MinimumHeightCm,
    IReadOnlyList<CreateProductAccessoryCommand> Accessories) : IRequest<Guid>;

public sealed class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(200);
        RuleFor(x => x.PricePerSquareMeter).GreaterThan(0);
        RuleFor(x => x.LaborCostPerSquareMeter).GreaterThanOrEqualTo(0);
        RuleFor(x => x.MinimumWidthCm).GreaterThan(0);
        RuleFor(x => x.MinimumHeightCm).GreaterThan(0);
    }
}

public sealed class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;

    public CreateProductCommandHandler(IApplicationDbContext dbContext, ICurrentUserService currentUser)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
    }

    public async Task<Guid> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var product = new Product
        {
            TenantId = _currentUser.TenantId.Value,
            Name = request.Name,
            ProductType = request.ProductType,
            PricePerSquareMeter = request.PricePerSquareMeter,
            LaborCostPerSquareMeter = request.LaborCostPerSquareMeter,
            MinimumWidthCm = request.MinimumWidthCm,
            MinimumHeightCm = request.MinimumHeightCm,
            Accessories = request.Accessories
                .Select(x => new ProductAccessory
                {
                    TenantId = _currentUser.TenantId.Value,
                    Name = x.Name,
                    Cost = x.Cost
                })
                .ToList()
        };

        _dbContext.Products.Add(product);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return product.Id;
    }
}
