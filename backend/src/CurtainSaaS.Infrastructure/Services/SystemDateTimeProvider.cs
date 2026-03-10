using CurtainSaaS.Application.Common.Interfaces;

namespace CurtainSaaS.Infrastructure.Services;

public class SystemDateTimeProvider : IDateTimeProvider
{
    public DateTime UtcNow => DateTime.UtcNow;
}
