using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class InstallationSchedule : TenantEntity
{
    public Guid OrderId { get; set; }

    public Order? Order { get; set; }

    public Guid InstallerUserId { get; set; }

    public User? InstallerUser { get; set; }

    public DateTime InstallationDateUtc { get; set; }

    public string CustomerAddress { get; set; } = string.Empty;

    public string? Notes { get; set; }

    public bool IsCompleted { get; set; }
}
