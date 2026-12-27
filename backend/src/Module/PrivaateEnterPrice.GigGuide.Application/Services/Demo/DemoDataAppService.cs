using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Timing;
using Abp.UI;
using Microsoft.Extensions.Configuration;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Demo.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain;
using Shesha.Domain.Enums;
using Shesha.NHibernate;
using Shesha.Services;
using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Demo
{
    /// <summary>
    /// Fills Gig Guide with invented clubs, gigs and people, and takes them out again. For admins only, and only while
    /// DemoData:IsEnabled is true in appsettings.json.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AnyAuthenticated)]
    public class DemoDataAppService : SheshaAppServiceBase
    {
        private const string EmailDomain = DemoPeople.EmailDomain;

        /// <summary>Added in one request, so that no request takes too long.</summary>
        private const int ClubsAtATime = 4;

        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly IRepository<Event, Guid> _eventRepository;
        private readonly IRepository<Artist, Guid> _artistRepository;
        private readonly IRepository<EntryType, Guid> _entryTypeRepository;
        private readonly IRepository<Discount, Guid> _discountRepository;
        private readonly IStoredFileService _fileService;
        private readonly DemoPeople _people;
        private readonly ISessionProvider _sessionProvider;
        private readonly IGigGuideAccess _access;
        private readonly IConfiguration _configuration;

        public DemoDataAppService(
            IRepository<Club, Guid> clubRepository,
            IRepository<Event, Guid> eventRepository,
            IRepository<Artist, Guid> artistRepository,
            IRepository<EntryType, Guid> entryTypeRepository,
            IRepository<Discount, Guid> discountRepository,
            IStoredFileService fileService,
            DemoPeople people,
            ISessionProvider sessionProvider,
            IGigGuideAccess access,
            IConfiguration configuration)
        {
            _clubRepository = clubRepository;
            _eventRepository = eventRepository;
            _artistRepository = artistRepository;
            _entryTypeRepository = entryTypeRepository;
            _discountRepository = discountRepository;
            _fileService = fileService;
            _people = people;
            _sessionProvider = sessionProvider;
            _access = access;
            _configuration = configuration;
        }

        public async Task<DemoStateDto> GetStateAsync()
        {
            CheckAdmin();
            return new DemoStateDto
            {
                IsEnabled = IsEnabled,
                Clubs = await DemoClubsInDatabase().CountAsync(c => c.IsActive),
                AllClubs = DemoClubs.All(Clock.Now.Date).Count
            };
        }

        /// <summary>
        /// Adds the next few demo clubs with their gigs. The caller starts with <see cref="ClearAsync"/>, repeats this until
        /// all are there, and ends with <see cref="AddPeopleAsync"/>.
        /// </summary>
        /// <returns>How many there are now</returns>
        public async Task<int> AddClubsAsync(int skip)
        {
            CheckAdmin();
            CheckEnabled();

            var clubs = DemoClubs.All(Clock.Now.Date).Skip(skip).Take(ClubsAtATime).ToList();
            foreach (var demo in clubs)
                await AddClubAsync(demo);
            return skip + clubs.Count;
        }

        /// <summary>Adds an owner, a staff member, customers and a club that waits for approval.</summary>
        public async Task<DemoLoginsDto> AddPeopleAsync()
        {
            CheckAdmin();
            CheckEnabled();

            using var _ = _access.RunAsSystem();
            var logins = await _people.AddAsync();
            await CurrentUnitOfWork.SaveChangesAsync();
            return logins;
        }

        public async Task ClearAsync()
        {
            CheckAdmin();

            using var _ = _access.RunAsSystem();
            var clubs = await DemoClubsInDatabase().ToListAsync();
            var ids = clubs.Select(c => c.Id).ToList();
            await _people.RemoveAsync(ids);
            foreach (var gig in await _eventRepository.GetAll().Where(e => ids.Contains(e.Club.Id)).ToListAsync())
                await _eventRepository.DeleteAsync(gig);
            foreach (var club in clubs)
                await _clubRepository.DeleteAsync(club);
            await CurrentUnitOfWork.SaveChangesAsync();
        }

        private void CheckEnabled()
        {
            if (!IsEnabled)
                throw new UserFriendlyException("Demo data is switched off. Set DemoData:IsEnabled to true in appsettings.json to use it.");
        }

        private bool IsEnabled => _configuration.GetValue<bool>("DemoData:IsEnabled");

        private void CheckAdmin()
        {
            if (!_access.HasFullAccess)
                throw new AbpAuthorizationException("Only an administrator can use the demo data.");
        }

        private IQueryable<Club> DemoClubsInDatabase() => _clubRepository.GetAll().Where(c => c.Email.EndsWith(EmailDomain));

        private async Task AddClubAsync(DemoClub demo)
        {
            var club = await _clubRepository.InsertAsync(new Club
            {
                Name = demo.Name,
                Description = demo.Description,
                Email = demo.Key + EmailDomain,
                OpeningTime = TimeSpan.FromHours(demo.Opens),
                ClosingTime = TimeSpan.FromHours(demo.Closes % 24),
                DressCode = demo.DressCode,
                HasParking = demo.HasParking,
                HasVipArea = demo.HasVipArea,
                Capacity = demo.Capacity,
                IsActive = true,
                Province = demo.Province,
                Address = new Address
                {
                    AddressLine1 = demo.Street,
                    Suburb = demo.Suburb,
                    Town = demo.Town,
                    Latitude = demo.Latitude,
                    Longitude = demo.Longitude
                },
                CoverImage = await PictureAsync(demo.Cover),
                Logo = await PictureAsync($"logo-{demo.Key}")
            });

            foreach (var gig in demo.Gigs)
                await AddGigAsync(club, demo, gig);
        }

        private async Task AddGigAsync(Club club, DemoClub demoClub, DemoGig demo)
        {
            var now = Clock.Now;
            var isOver = demo.Status == RefListEventStatus.Completed;
            var isOnNow = demo.Inside != null && !isOver;
            var starts = isOnNow
                ? now.Date.AddHours(now.Hour - 1)
                : now.Date.AddDays(demo.Day).AddHours(demo.Starts);
            var ends = starts.AddHours(demo.Hours);
            // Made on a day when this one has already ended: then it is next week
            if (ends <= now && !isOver)
                (starts, ends) = (starts.AddDays(7), ends.AddDays(7));

            var gig = await _eventRepository.InsertAsync(new Event
            {
                Club = club,
                Name = demo.Name,
                Description = demo.Description,
                StartDateTime = starts,
                EndDateTime = ends,
                LastEntryTime = OnClock(demo.LastEntry),
                Genre = demo.Genre,
                DressCode = demoClub.DressCode,
                AgeRestriction = demo.Age,
                Capacity = demoClub.Capacity,
                MaleRatio = demo.MenPercent,
                FemaleRatio = 100 - demo.MenPercent,
                Status = demo.Status,
                Image = await PictureAsync(demo.Picture)
            });
            await CurrentUnitOfWork.SaveChangesAsync();

            for (var i = 0; i < demo.Artists.Length; i++)
            {
                var (name, hour) = demo.Artists[i];
                await _artistRepository.InsertAsync(new Artist
                {
                    Event = gig,
                    Name = name,
                    SetTime = isOnNow ? null : OnClock(hour),
                    IsHeadliner = i == 0
                });
            }

            foreach (var price in demo.Prices)
                await _entryTypeRepository.InsertAsync(new EntryType
                {
                    Event = gig,
                    Name = price.Name,
                    Price = price.Price,
                    AvailableQuantity = price.Left,
                    FromTime = OnClock(price.From),
                    UntilTime = OnClock(price.Until),
                    Description = price.Includes
                });

            foreach (var special in demo.Specials)
                await _discountRepository.InsertAsync(new Discount
                {
                    Event = gig,
                    DiscountType = special.Name,
                    DiscountValue = special.Value,
                    ValueType = special.IsPercentage ? RefListDiscountValueType.Percentage : RefListDiscountValueType.Amount,
                    ValidFrom = special.From is { } from ? starts.Date.AddHours(from) : null,
                    ValidUntil = special.Until is { } until ? starts.Date.AddHours(until) : null
                });

            // Saving an event never writes the numbers at the door, see Event
            if (demo.Inside is var (men, women))
                await _sessionProvider.Session
                    .CreateQuery($"update {typeof(Event).FullName} set LiveMaleCount = :men, LiveFemaleCount = :women where Id = :id")
                    .SetParameter("men", men)
                    .SetParameter("women", women)
                    .SetParameter("id", gig.Id)
                    .ExecuteUpdateAsync();
        }

        /// <summary>25 is one o'clock the next morning.</summary>
        private static TimeSpan? OnClock(int? hour) => hour == null ? null : TimeSpan.FromHours(hour.Value % 24);

        /// <summary>Empty when there is no such picture. Not every club has a logo.</summary>
        private async Task<StoredFile?> PictureAsync(string name)
        {
            var assembly = typeof(DemoDataAppService).Assembly;
            var resource = assembly.GetManifestResourceNames().FirstOrDefault(r => r.EndsWith($".{name}.jpg", StringComparison.Ordinal));
            if (resource == null)
                return null;

            await using var stream = assembly.GetManifestResourceStream(resource)!;
            return (await _fileService.CreateFileAsync(stream, $"{name}.jpg")).File;
        }
    }
}
