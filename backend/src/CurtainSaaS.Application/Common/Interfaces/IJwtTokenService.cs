using CurtainSaaS.Domain.Entities;

namespace CurtainSaaS.Application.Common.Interfaces;

public interface IJwtTokenService
{
    string GenerateToken(User user);
}
