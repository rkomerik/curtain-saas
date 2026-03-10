using Amazon;
using Amazon.S3;
using Amazon.S3.Model;
using CurtainSaaS.Application.Common.Interfaces;
using Microsoft.Extensions.Options;

namespace CurtainSaaS.Infrastructure.Services;

public class S3FileStorageService : IFileStorageService
{
    private readonly S3Options _options;

    public S3FileStorageService(IOptions<S3Options> options)
    {
        _options = options.Value;
    }

    public async Task<string> UploadAsync(string fileName, Stream stream, string contentType, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(_options.Endpoint) || string.IsNullOrWhiteSpace(_options.BucketName))
        {
            return $"/uploads/{fileName}";
        }

        var config = new AmazonS3Config
        {
            ServiceURL = _options.Endpoint,
            ForcePathStyle = _options.ForcePathStyle,
            AuthenticationRegion = "us-east-1"
        };

        using var client = new AmazonS3Client(_options.AccessKey, _options.SecretKey, config);
        var request = new PutObjectRequest
        {
            BucketName = _options.BucketName,
            Key = fileName,
            InputStream = stream,
            ContentType = contentType,
            AutoCloseStream = false
        };

        await client.PutObjectAsync(request, cancellationToken);

        var normalizedEndpoint = _options.Endpoint.TrimEnd('/');
        return $"{normalizedEndpoint}/{_options.BucketName}/{fileName}";
    }
}
