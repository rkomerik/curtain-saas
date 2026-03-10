using CurtainSaaS.Application.Features.Orders;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CurtainSaaS.Api.Controllers.Orders;

[Authorize]
[ApiController]
[Route("api/orders")]
public class OrdersController : ControllerBase
{
    private readonly IMediator _mediator;

    public OrdersController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    public async Task<IActionResult> GetOrders(CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetOrdersQuery(), cancellationToken);
        return Ok(result);
    }

    [HttpPost("from-quotation")]
    public async Task<IActionResult> ConvertQuotationToOrder([FromBody] ConvertQuotationToOrderCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        return Ok(new { id = result });
    }

    [HttpPut("{orderId:guid}/status")]
    public async Task<IActionResult> UpdateStatus(Guid orderId, [FromBody] UpdateOrderStatusCommand command, CancellationToken cancellationToken)
    {
        if (orderId != command.OrderId)
        {
            return BadRequest("OrderId mismatch.");
        }

        await _mediator.Send(command, cancellationToken);
        return NoContent();
    }
}
