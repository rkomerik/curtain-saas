using CurtainSaaS.Domain.Common;
using CurtainSaaS.Domain.Enums;

namespace CurtainSaaS.Domain.Entities;

public class Order : TenantEntity
{
    public Guid CustomerId { get; set; }

    public Customer? Customer { get; set; }

    public Guid? MeasurementId { get; set; }

    public Measurement? Measurement { get; set; }

    public Guid? QuotationId { get; set; }

    public Quotation? Quotation { get; set; }

    public OrderStatus Status { get; set; } = OrderStatus.Draft;

    public decimal TotalPrice { get; set; }

    public ICollection<OrderLine> Lines { get; set; } = new List<OrderLine>();

    public ICollection<OrderStatusHistory> StatusHistory { get; set; } = new List<OrderStatusHistory>();
}
