using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class Tenant : BaseEntity
{
    public string Name { get; set; } = string.Empty;

    public string Subdomain { get; set; } = string.Empty;

    public string? PlanName { get; set; }

    public bool IsActive { get; set; } = true;

    public ICollection<User> Users { get; set; } = new List<User>();
}
