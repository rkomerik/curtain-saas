using CurtainSaaS.Application.Features.Quotations;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CurtainSaaS.Api.Controllers.Quotations;

[Authorize]
[ApiController]
[Route("api/quotations")]
public class QuotationsController : ControllerBase
{
    private readonly IMediator _mediator;

    public QuotationsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetQuotations(CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetQuotationsQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpPost("from-measurement")]
    public async Task<IActionResult> CreateFromMeasurement([FromBody] CreateQuotationFromMeasurementCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        return Ok(new { id = result });
    }
}
