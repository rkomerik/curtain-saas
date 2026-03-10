using CurtainSaaS.Application.Features.Production;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CurtainSaaS.Api.Controllers.Production;

[Authorize]
[ApiController]
[Route("api/production")]
public class ProductionController : ControllerBase
{
    private readonly IMediator _mediator;

    public ProductionController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard(CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetProductionDashboardQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpPost("start")]
    public async Task<IActionResult> StartProduction([FromBody] StartProductionCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        return Ok(new { id = result });
    }

    [HttpPost("complete")]
    public async Task<IActionResult> CompleteProduction([FromBody] CompleteProductionCommand command, CancellationToken cancellationToken)
    {
        await _mediator.Send(command, cancellationToken);
        return NoContent();
    }
}
