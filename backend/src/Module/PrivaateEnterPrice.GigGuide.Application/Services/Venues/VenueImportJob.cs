using Abp;
using Abp.BackgroundJobs;
using Abp.Dependency;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Venues.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Domain;
using Shesha.Locks;
using System;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Venues
{
    /// <summary>
    /// Saves imported venues as clubs. They start switched off until an admin has checked them.
    /// A club with the same name in the same town is left as it is, so running a batch twice does no harm.
    /// </summary>
    public class VenueImportJob : AsyncBackgroundJob<VenueBatch>, ITransientDependency
    {
        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly IRepository<Address, Guid> _addressRepository;
        private readonly IGigGuideAccess _access;
        private readonly ILockFactory _lockFactory;

        public VenueImportJob(
            IRepository<Club, Guid> clubRepository,
            IRepository<Address, Guid> addressRepository,
            IGigGuideAccess access,
            ILockFactory lockFactory)
        {
            _clubRepository = clubRepository;
            _addressRepository = addressRepository;
            _access = access;
            _lockFactory = lockFactory;
        }

        public override async Task ExecuteAsync(VenueBatch args)
        {
            // One batch at a time: two at once could both add the same new venue.
            var done = await _lockFactory.DoExclusiveAsync(
                nameof(VenueImportJob), TimeSpan.FromMinutes(5), TimeSpan.FromMinutes(1), TimeSpan.FromSeconds(1), () => SaveAsync(args));
            if (!done)
                throw new AbpException("Another venue import is still running."); // Hangfire tries again later
        }

        private async Task SaveAsync(VenueBatch args)
        {
            using var _ = _access.RunAsSystem();
            using var unitOfWork = UnitOfWorkManager.Begin();

            foreach (var venue in args.Clubs!.Where(v => !string.IsNullOrWhiteSpace(v.ClubName)))
                await SaveAsync(venue);

            await unitOfWork.CompleteAsync();
        }

        private async Task SaveAsync(Venue venue)
        {
            var name = Text(venue.ClubName, 200)!;
            var town = Text(venue.City, 100);
            var lowerName = name.ToLowerInvariant();
            var lowerTown = (town ?? "").ToLowerInvariant();

            var sameName = await _clubRepository.GetAll().Where(c => c.Name.ToLower() == lowerName).ToListAsync();
            if (sameName.Any(c => (c.Address?.Town ?? "").ToLowerInvariant() == lowerTown))
                return;

            await _clubRepository.InsertAsync(new Club
            {
                Name = name,
                Description = Text(venue.Description, 2000),
                Email = Text(venue.Email, 200),
                Phone = Text(venue.Phone, 50),
                Website = Link(venue.Website),
                LogoUrl = Link(venue.LogoUrl),
                CoverImageUrl = Link(venue.CoverImageUrl),
                OpeningTime = Time(venue.OpeningHours),
                ClosingTime = Time(venue.ClosingHours),
                HasParking = venue.HasParking,
                HasVipArea = venue.HasVIPArea,
                Capacity = venue.Capacity > 0 ? venue.Capacity : null,
                FacebookLink = Link(venue.FacebookLink),
                InstagramLink = Link(venue.InstagramLink),
                TwitterLink = Link(venue.TwitterLink),
                TiktokLink = Link(venue.TiktokLink),
                Province = Province(venue.Province),
                Address = await SaveAddressAsync(venue, town),
                IsActive = false
            });
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        private async Task<Address?> SaveAddressAsync(Venue venue, string? town)
        {
            var street = Text(venue.AddressLocation, 200) ?? town;
            if (street == null)
                return null;

            var hasPosition = venue.Latitude is >= -90 and <= 90 && venue.Longitude is >= -180 and <= 180;
            return await _addressRepository.InsertAsync(new Address
            {
                AddressLine1 = street,
                Town = town,
                Latitude = hasPosition ? venue.Latitude : null,
                Longitude = hasPosition ? venue.Longitude : null
            });
        }

        private static string? Text(string? value, int maxLength)
        {
            value = value?.Trim();
            if (string.IsNullOrEmpty(value))
                return null;
            return value.Length <= maxLength ? value : value[..maxLength];
        }

        /// <summary>Scraped links end up in front of customers, so only normal web addresses are kept.</summary>
        private static string? Link(string? value)
        {
            var link = value?.Trim();
            return link is { Length: <= 500 }
                && Uri.TryCreate(link, UriKind.Absolute, out var uri)
                && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps)
                    ? link
                    : null;
        }

        private static TimeSpan? Time(string? value) =>
            TimeOnly.TryParse(value?.Trim().ToLowerInvariant().Replace('h', ':'), CultureInfo.InvariantCulture, out var time)
                ? time.ToTimeSpan()
                : null;

        private static RefListProvince? Province(string? value) =>
            Enum.TryParse<RefListProvince>((value ?? "").Replace(" ", "").Replace("-", ""), true, out var province)
            && Enum.IsDefined(province)
                ? province
                : null;
    }
}
