using Abp.BackgroundJobs;
using Abp.Dependency;
using Abp.Events.Bus.Entities;
using Abp.Events.Bus.Handlers;
using Abp.Runtime.Caching;
using PrivaateEnterPrice.GigGuide.Application.Services.Pictures;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using System;
using System.Linq;

namespace PrivaateEnterPrice.GigGuide.Application.EventHandlers
{
    /// <summary>
    /// When a club or event is saved with a link to a picture on another website, <see cref="PictureDownloadJob"/>
    /// makes our own copy. Otherwise the picture is gone as soon as the other website removes it.
    /// </summary>
    public class LinkedPictureHandler : ITransientDependency,
        IEventHandler<EntityCreatedEventData<Club>>,
        IEventHandler<EntityUpdatedEventData<Club>>,
        IEventHandler<EntityCreatedEventData<Event>>,
        IEventHandler<EntityUpdatedEventData<Event>>
    {
        /// <summary>An event is saved with every guest at the door, so a link that does not work must not be tried each time.</summary>
        private static readonly TimeSpan TryAgainAfter = TimeSpan.FromHours(12);

        private readonly IBackgroundJobManager _jobManager;
        private readonly ICacheManager _cacheManager;

        public LinkedPictureHandler(IBackgroundJobManager jobManager, ICacheManager cacheManager)
        {
            _jobManager = jobManager;
            _cacheManager = cacheManager;
        }

        public void HandleEvent(EntityCreatedEventData<Club> change) => Check(change.Entity);
        public void HandleEvent(EntityUpdatedEventData<Club> change) => Check(change.Entity);
        public void HandleEvent(EntityCreatedEventData<Event> change) => Check(change.Entity);
        public void HandleEvent(EntityUpdatedEventData<Event> change) => Check(change.Entity);

        private void Check(Club club) => Download(new LinkedPictures { ClubId = club.Id },
            club.Logo == null ? club.LogoUrl : null, club.CoverImage == null ? club.CoverImageUrl : null);

        private void Check(Event entity) => Download(new LinkedPictures { EventId = entity.Id },
            entity.Image == null ? entity.ImageUrl : null);

        private void Download(LinkedPictures pictures, params string?[] links)
        {
            var key = string.Join(' ', links.Where(link => !string.IsNullOrWhiteSpace(link)));
            if (key.Length == 0)
                return;

            var tried = _cacheManager.GetCache(nameof(LinkedPictureHandler));
            key = $"{pictures.ClubId ?? pictures.EventId} {key}";
            if (tried.GetOrDefault(key) != null)
                return;

            tried.Set(key, true, absoluteExpireTime: DateTimeOffset.UtcNow.Add(TryAgainAfter));
            _jobManager.Enqueue<PictureDownloadJob, LinkedPictures>(pictures);
        }
    }
}
