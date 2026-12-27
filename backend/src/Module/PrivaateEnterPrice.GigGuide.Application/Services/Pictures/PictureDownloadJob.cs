using Abp.BackgroundJobs;
using Abp.Dependency;
using Abp.Domain.Entities;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Domain;
using Shesha.Services;
using System;
using System.IO;
using System.Net.Http;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Pictures
{
    /// <summary>
    /// Turns pictures on other websites into our own: it downloads them, keeps them with the uploaded pictures and
    /// empties the link. A link that does not work stays as it is, and an uploaded picture is never replaced.
    /// </summary>
    public class PictureDownloadJob : AsyncBackgroundJob<LinkedPictures>, ITransientDependency
    {
        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly IRepository<Event, Guid> _eventRepository;
        private readonly IStoredFileService _fileService;
        private readonly PictureDownloader _downloader;
        private readonly IGigGuideAccess _access;

        public PictureDownloadJob(
            IRepository<Club, Guid> clubRepository,
            IRepository<Event, Guid> eventRepository,
            IStoredFileService fileService,
            PictureDownloader downloader,
            IGigGuideAccess access)
        {
            _clubRepository = clubRepository;
            _eventRepository = eventRepository;
            _fileService = fileService;
            _downloader = downloader;
            _access = access;
        }

        public override async Task ExecuteAsync(LinkedPictures args)
        {
            using var _ = _access.RunAsSystem();

            if (args.ClubId is { } clubId)
            {
                await KeepAsync(_clubRepository, clubId, "logo", c => c.Logo == null ? c.LogoUrl : null, (c, file) => (c.Logo, c.LogoUrl) = (file, null));
                await KeepAsync(_clubRepository, clubId, "cover", c => c.CoverImage == null ? c.CoverImageUrl : null, (c, file) => (c.CoverImage, c.CoverImageUrl) = (file, null));
            }

            if (args.EventId is { } eventId)
                await KeepAsync(_eventRepository, eventId, "gig", e => e.Image == null ? e.ImageUrl : null, (e, file) => (e.Image, e.ImageUrl) = (file, null));
        }

        private async Task KeepAsync<T>(IRepository<T, Guid> repository, Guid id, string name, Func<T, string?> getLink, Action<T, StoredFile> keep)
            where T : class, IEntity<Guid>
        {
            string? link;
            using (var unitOfWork = UnitOfWorkManager.Begin())
            {
                link = await repository.FirstOrDefaultAsync(id) is { } entity ? getLink(entity) : null;
                await unitOfWork.CompleteAsync();
            }

            // Outside a unit of work: another website can be slow, and the record must not stay locked meanwhile
            if (string.IsNullOrWhiteSpace(link) || await DownloadAsync(link) is not { } picture)
                return;

            using (var unitOfWork = UnitOfWorkManager.Begin())
            {
                if (await repository.FirstOrDefaultAsync(id) is { } entity && getLink(entity) == link)
                {
                    using var stream = new MemoryStream(picture.Content);
                    keep(entity, (await _fileService.CreateFileAsync(stream, name + picture.Extension)).File);
                }
                await unitOfWork.CompleteAsync();
            }
        }

        private async Task<DownloadedPicture?> DownloadAsync(string link)
        {
            try
            {
                var picture = await _downloader.GetAsync(link);
                if (picture == null)
                    Logger.Warn($"No picture found at {link}");
                return picture;
            }
            catch (Exception e) when (e is HttpRequestException or OperationCanceledException or IOException)
            {
                Logger.Warn($"The picture at {link} could not be downloaded: {e.Message}");
                return null;
            }
        }
    }
}
