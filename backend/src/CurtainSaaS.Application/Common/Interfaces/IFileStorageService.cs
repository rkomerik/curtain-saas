namespace CurtainSaaS.Application.Common.Interfaces;

public interface IFileStorageService
{
    Task<string> UploadAsync(string fileName, Stream stream, string contentType, CancellationToken cancellationToken);
}
