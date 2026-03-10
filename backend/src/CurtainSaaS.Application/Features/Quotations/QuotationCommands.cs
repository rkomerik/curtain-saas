using CurtainSaaS.Application.Common.Interfaces;
using CurtainSaaS.Application.Common.Models;
using CurtainSaaS.Domain.Entities;
using CurtainSaaS.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CurtainSaaS.Application.Features.Quotations;

public sealed class QuotationItemDto
{
    public Guid ProductId { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal WidthCm { get; set; }
    public decimal HeightCm { get; set; }
    public decimal AreaSquareMeter { get; set; }
    public decimal ProductCost { get; set; }
    public decimal LaborCost { get; set; }
    public decimal AccessoriesCost { get; set; }
    public decimal InstallationCost { get; set; }
    public decimal ProfitMarginAmount { get; set; }
    public decimal TotalPrice { get; set; }
}

public sealed class QuotationDto
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public Guid? MeasurementId { get; set; }
    public DateTime ValidUntilUtc { get; set; }
    public QuotationStatus Status { get; set; }
    public decimal SubTotal { get; set; }
    public decimal InstallationCost { get; set; }
    public decimal LaborCost { get; set; }
    public decimal AccessoriesCost { get; set; }
    public decimal ProfitMarginAmount { get; set; }
    public decimal TotalAmount { get; set; }
    public IReadOnlyList<QuotationItemDto> Items { get; set; } = Array.Empty<QuotationItemDto>();
}

public sealed record GetQuotationsQuery() : IRequest<IReadOnlyList<QuotationDto>>;

public sealed class GetQuotationsQueryHandler : IRequestHandler<GetQuotationsQuery, IReadOnlyList<QuotationDto>>
{
    private readonly IApplicationDbContext _dbContext;

    public GetQuotationsQueryHandler(IApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<IReadOnlyList<QuotationDto>> Handle(GetQuotationsQuery request, CancellationToken cancellationToken)
    {
        return await _dbContext.Quotations
            .AsNoTracking()
            .Include(x => x.Items)
            .OrderByDescending(x => x.CreatedAtUtc)
            .Select(x => new QuotationDto
            {
                Id = x.Id,
                CustomerId = x.CustomerId,
                MeasurementId = x.MeasurementId,
                ValidUntilUtc = x.ValidUntilUtc,
                Status = x.Status,
                SubTotal = x.SubTotal,
                InstallationCost = x.InstallationCost,
                LaborCost = x.LaborCost,
                AccessoriesCost = x.AccessoriesCost,
                ProfitMarginAmount = x.ProfitMarginAmount,
                TotalAmount = x.TotalAmount,
                Items = x.Items.Select(item => new QuotationItemDto
                {
                    ProductId = item.ProductId,
                    Description = item.Description,
                    WidthCm = item.WidthCm,
                    HeightCm = item.HeightCm,
                    AreaSquareMeter = item.AreaSquareMeter,
                    ProductCost = item.ProductCost,
                    LaborCost = item.LaborCost,
                    AccessoriesCost = item.AccessoriesCost,
                    InstallationCost = item.InstallationCost,
                    ProfitMarginAmount = item.ProfitMarginAmount,
                    TotalPrice = item.TotalPrice
                }).ToList()
            })
            .ToListAsync(cancellationToken);
    }
}

public sealed record CreateQuotationFromMeasurementCommand(
    Guid CustomerId,
    Guid MeasurementId,
    DateTime? ValidUntilUtc,
    decimal InstallationCost,
    decimal AccessoriesCost,
    decimal ProfitMarginPercentage) : IRequest<Guid>;

public sealed class CreateQuotationFromMeasurementCommandValidator : AbstractValidator<CreateQuotationFromMeasurementCommand>
{
    public CreateQuotationFromMeasurementCommandValidator()
    {
        RuleFor(x => x.CustomerId).NotEmpty();
        RuleFor(x => x.MeasurementId).NotEmpty();
        RuleFor(x => x.InstallationCost).GreaterThanOrEqualTo(0);
        RuleFor(x => x.AccessoriesCost).GreaterThanOrEqualTo(0);
        RuleFor(x => x.ProfitMarginPercentage).GreaterThanOrEqualTo(0).LessThanOrEqualTo(100);
    }
}

public sealed class CreateQuotationFromMeasurementCommandHandler : IRequestHandler<CreateQuotationFromMeasurementCommand, Guid>
{
    private readonly IApplicationDbContext _dbContext;
    private readonly ICurrentUserService _currentUser;
    private readonly IPricingEngine _pricingEngine;

    public CreateQuotationFromMeasurementCommandHandler(
        IApplicationDbContext dbContext,
        ICurrentUserService currentUser,
        IPricingEngine pricingEngine)
    {
        _dbContext = dbContext;
        _currentUser = currentUser;
        _pricingEngine = pricingEngine;
    }

    public async Task<Guid> Handle(CreateQuotationFromMeasurementCommand request, CancellationToken cancellationToken)
    {
        if (_currentUser.TenantId is null)
        {
            throw new UnauthorizedAccessException("Tenant context is missing.");
        }

        var measurement = await _dbContext.Measurements
            .Include(x => x.Rooms)
            .ThenInclude(x => x.Windows)
            .FirstOrDefaultAsync(
                x => x.Id == request.MeasurementId && x.CustomerId == request.CustomerId,
                cancellationToken);

        if (measurement is null)
        {
            throw new InvalidOperationException("Measurement not found.");
        }

        var windows = measurement.Rooms.SelectMany(x => x.Windows).ToList();

        if (windows.Count == 0)
        {
            throw new InvalidOperationException("Measurement has no windows.");
        }

        var productTypes = windows.Select(x => x.ProductType).Distinct().ToList();

        var products = await _dbContext.Products
            .Where(x => productTypes.Contains(x.ProductType))
            .Include(x => x.Accessories)
            .ToListAsync(cancellationToken);

        var missingProductType = productTypes.FirstOrDefault(type => products.All(x => x.ProductType != type));
        if (missingProductType != default && products.All(x => x.ProductType != missingProductType))
        {
            throw new InvalidOperationException($"No product defined for type: {missingProductType}");
        }

        var perWindowInstallation = request.InstallationCost / windows.Count;
        var perWindowAccessories = request.AccessoriesCost / windows.Count;

        var quotation = new Quotation
        {
            TenantId = _currentUser.TenantId.Value,
            CustomerId = request.CustomerId,
            MeasurementId = request.MeasurementId,
            ValidUntilUtc = request.ValidUntilUtc ?? DateTime.UtcNow.AddDays(15),
            Status = QuotationStatus.Draft
        };

        var subtotal = 0m;
        var totalLabor = 0m;
        var totalInstallation = 0m;
        var totalAccessories = 0m;
        var totalProfit = 0m;

        foreach (var window in windows)
        {
            var product = products.FirstOrDefault(x => x.ProductType == window.ProductType)
                ?? throw new InvalidOperationException($"No product defined for type: {window.ProductType}");

            var width = Math.Max(window.WidthCm, product.MinimumWidthCm);
            var height = Math.Max(window.HeightCm, product.MinimumHeightCm);
            var accessoryBaseCost = product.Accessories.Sum(x => x.Cost) + perWindowAccessories;

            var breakdown = _pricingEngine.Calculate(new PriceCalculationRequest
            {
                WidthCm = width,
                HeightCm = height,
                UnitPricePerSquareMeter = product.PricePerSquareMeter,
                LaborCostPerSquareMeter = product.LaborCostPerSquareMeter,
                InstallationCost = perWindowInstallation,
                AccessoriesCost = accessoryBaseCost,
                ProfitMarginPercentage = request.ProfitMarginPercentage
            });

            var item = new QuotationItem
            {
                TenantId = _currentUser.TenantId.Value,
                ProductId = product.Id,
                Description = $"{window.Name} - {product.Name}",
                WidthCm = width,
                HeightCm = height,
                AreaSquareMeter = breakdown.AreaSquareMeter,
                ProductCost = breakdown.ProductCost,
                LaborCost = breakdown.LaborCost,
                InstallationCost = breakdown.InstallationCost,
                AccessoriesCost = breakdown.AccessoriesCost,
                ProfitMarginAmount = breakdown.ProfitMarginAmount,
                TotalPrice = breakdown.TotalPrice
            };

            quotation.Items.Add(item);
            subtotal += breakdown.ProductCost;
            totalLabor += breakdown.LaborCost;
            totalInstallation += breakdown.InstallationCost;
            totalAccessories += breakdown.AccessoriesCost;
            totalProfit += breakdown.ProfitMarginAmount;
        }

        quotation.SubTotal = Math.Round(subtotal, 2);
        quotation.LaborCost = Math.Round(totalLabor, 2);
        quotation.InstallationCost = Math.Round(totalInstallation, 2);
        quotation.AccessoriesCost = Math.Round(totalAccessories, 2);
        quotation.ProfitMarginAmount = Math.Round(totalProfit, 2);
        quotation.TotalAmount = Math.Round(quotation.SubTotal + quotation.LaborCost + quotation.InstallationCost + quotation.AccessoriesCost + quotation.ProfitMarginAmount, 2);

        _dbContext.Quotations.Add(quotation);
        await _dbContext.SaveChangesAsync(cancellationToken);

        return quotation.Id;
    }
}
