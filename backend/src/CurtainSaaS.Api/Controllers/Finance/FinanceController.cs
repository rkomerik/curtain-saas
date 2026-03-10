using CurtainSaaS.Application.Features.Finance;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CurtainSaaS.Api.Controllers.Finance;

[Authorize]
[ApiController]
[Route("api/finance")]
public class FinanceController : ControllerBase
{
    private readonly IMediator _mediator;

    public FinanceController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("invoices")]
    public async Task<IActionResult> GetInvoices(CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetInvoicesQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpPost("invoices")]
    public async Task<IActionResult> CreateInvoice([FromBody] CreateInvoiceCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        return Ok(new { id = result });
    }

    [HttpPost("payments")]
    public async Task<IActionResult> RecordPayment([FromBody] RecordPaymentCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        return Ok(new { id = result });
    }

    [HttpGet("outstanding-balances")]
    public async Task<IActionResult> GetOutstandingBalances(CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetOutstandingBalancesQuery(), cancellationToken);
        return Ok(result);
    }
}
