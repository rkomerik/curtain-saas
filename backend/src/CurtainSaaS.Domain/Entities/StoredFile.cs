using CurtainSaaS.Domain.Common;

namespace CurtainSaaS.Domain.Entities;

public class StoredFile : TenantEntity
{
    public string EntityType { get; set; } = string.Empty;

    public Guid EntityId { get; set; }

    public string FileName { get; set; } = string.Empty;

    public string Url { get; set; } = string.Empty;

    public string ContentType { get; set; } = string.Empty;

    public long SizeInBytes { get; set; }
}
