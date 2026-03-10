using CurtainSaaS.Application.Features.Installations;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CurtainSaaS.Api.Controllers.Installations;

[Authorize]
[ApiController]
[Route("api/installations")]
public class InstallationsController : ControllerBase
{
    private readonly IMediator _mediator;

    public InstallationsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetInstallations([FromQuery] DateTime? fromUtc, [FromQuery] DateTime? toUtc, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetInstallationsQuery(fromUtc, toUtc), cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> ScheduleInstallation([FromBody] ScheduleInstallationCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        return Ok(new { id = result });
    }

    [HttpPost("{installationScheduleId:guid}/complete")]
    public async Task<IActionResult> CompleteInstallation(Guid installationScheduleId, CancellationToken cancellationToken)
    {
        await _mediator.Send(new CompleteInstallationCommand(installationScheduleId), cancellationToken);
        return NoContent();
    }
}
