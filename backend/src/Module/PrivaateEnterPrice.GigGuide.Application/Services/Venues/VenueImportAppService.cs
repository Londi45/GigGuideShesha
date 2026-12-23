using Abp.BackgroundJobs;
using Abp.UI;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using PrivaateEnterPrice.GigGuide.Application.Services.Venues.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain.Enums;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Venues
{
    /// <summary>
    /// Receives batches of venues from the n8n scraper. It only puts them in the queue; <see cref="VenueImportJob"/>
    /// saves them, and Hangfire tries again when that fails. This replaces Kafka in the Java app.
    /// The caller has no login, so it must send the key from VenueImport:ApiKey in the X-Api-Key header.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AllowAnonymous)]
    public class VenueImportAppService : SheshaAppServiceBase
    {
        private readonly IBackgroundJobManager _jobManager;
        private readonly IConfiguration _configuration;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public VenueImportAppService(
            IBackgroundJobManager jobManager, IConfiguration configuration, IHttpContextAccessor httpContextAccessor)
        {
            _jobManager = jobManager;
            _configuration = configuration;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task ImportAsync(VenueBatch batch)
        {
            CheckKey();
            batch.Check();
            await _jobManager.EnqueueAsync<VenueImportJob, VenueBatch>(batch);
        }

        private void CheckKey()
        {
            var expected = _configuration["VenueImport:ApiKey"];
            if (string.IsNullOrWhiteSpace(expected))
                throw new UserFriendlyException("The venue import is switched off. Set VenueImport:ApiKey to switch it on.");

            var received = _httpContextAccessor.HttpContext?.Request.Headers["X-Api-Key"].ToString() ?? "";
            if (!CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(received), Encoding.UTF8.GetBytes(expected)))
                throw new Abp.Authorization.AbpAuthorizationException("The import key is missing or wrong.");
        }
    }
}
