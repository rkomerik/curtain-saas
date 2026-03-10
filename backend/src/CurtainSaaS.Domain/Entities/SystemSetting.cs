using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class SystemSetting : TenantEntity
{
    public string Key { get; set; } = string.Empty;

    public string Value { get; set; } = string.Empty;
}
