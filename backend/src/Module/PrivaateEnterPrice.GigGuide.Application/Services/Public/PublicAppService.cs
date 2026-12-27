using Abp.Domain.Repositories;
using Abp.Timing;
using Abp.UI;
using Microsoft.AspNetCore.Mvc;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Public.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain;
using Shesha.Domain.Enums;
using Shesha.Services;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Reflection;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Public
{
    /// <summary>
    /// For customers, who do not have to sign in. Read-only: published gigs that have not ended, and active clubs.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AllowAnonymous)]
    public class PublicAppService : SheshaAppServiceBase
    {
        private const int MaxClubsNear = 50;
        private const int GigsPerClub = 3;
        private const string ImagePath = "/api/services/GigGuide/Public";

        private readonly IRepository<Event, Guid> _eventRepository;
        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly IRepository<Artist, Guid> _artistRepository;
        private readonly IRepository<EntryType, Guid> _entryTypeRepository;
        private readonly IRepository<Discount, Guid> _discountRepository;
        private readonly IRepository<PlannedGig, Guid> _plannedRepository;
        private readonly IStoredFileService _fileService;
        private readonly IGigGuideAccess _access;

        public PublicAppService(
            IRepository<Event, Guid> eventRepository,
            IRepository<Club, Guid> clubRepository,
            IRepository<Artist, Guid> artistRepository,
            IRepository<EntryType, Guid> entryTypeRepository,
            IRepository<Discount, Guid> discountRepository,
            IRepository<PlannedGig, Guid> plannedRepository,
            IStoredFileService fileService,
            IGigGuideAccess access)
        {
            _eventRepository = eventRepository;
            _clubRepository = clubRepository;
            _artistRepository = artistRepository;
            _entryTypeRepository = entryTypeRepository;
            _discountRepository = discountRepository;
            _plannedRepository = plannedRepository;
            _fileService = fileService;
            _access = access;
        }

        public async Task<PublicPage<PublicGigDto>> GetGigsAsync(PublicGigsInput input)
        {
            using var _ = _access.RunAsSystem();

            var query = FindGigs(input);
            var totalCount = await query.CountAsync();
            var gigs = await query
                .OrderBy(e => e.StartDateTime).ThenBy(e => e.Name)
                .Skip(input.SkipCount).Take(input.MaxResultCount)
                .ToListAsync();

            return new PublicPage<PublicGigDto> { TotalCount = totalCount, Items = await ToGigsAsync(gigs) };
        }

        /// <summary>How many gigs there are of each kind of music. Kinds without gigs are left out.</summary>
        public async Task<List<PublicGenreDto>> GetGenresAsync()
        {
            using var _ = _access.RunAsSystem();
            return await VisibleGigs()
                .Where(e => e.Genre != null)
                .GroupBy(e => e.Genre)
                .Select(g => new PublicGenreDto { Genre = g.Key!.Value, Gigs = g.Count() })
                .ToListAsync();
        }

        /// <summary>
        /// Gigs around a place, nearest first. Only gigs at clubs with a map position can be found.
        /// The customer's location is used for this one search and is not saved.
        /// </summary>
        [HttpPost] // A location must not end up in web server logs, which keep the address of every GET
        public async Task<PublicPage<PublicGigDto>> FindGigsNearAsync(GigsNearInput input)
        {
            input.Check();
            using var _ = _access.RunAsSystem();

            var area = new SearchArea(input);
            decimal south = area.South, north = area.North, west = area.West, east = area.East;

            var found = (await FindGigs(input)
                    .Where(e => e.Club.Address.Latitude >= south && e.Club.Address.Latitude <= north
                                && e.Club.Address.Longitude >= west && e.Club.Address.Longitude <= east)
                    .Select(e => new { e.Id, e.Name, e.StartDateTime, e.Club.Address.Latitude, e.Club.Address.Longitude })
                    .ToListAsync())
                .Select(e => (e.Id, e.Name, e.StartDateTime, Km: area.KmTo(e.Latitude!.Value, e.Longitude!.Value)))
                .Where(x => x.Km <= area.RadiusKm)
                .OrderBy(x => x.Km).ThenBy(x => x.StartDateTime).ThenBy(x => x.Name)
                .ToList();

            var page = found.Skip(input.SkipCount).Take(input.MaxResultCount).ToList();
            var ids = page.Select(x => x.Id).ToList();
            var gigs = ids.Count == 0
                ? []
                : (await ToGigsAsync(await _eventRepository.GetAll().Where(e => ids.Contains(e.Id)).ToListAsync()))
                    .ToDictionary(g => g.Id);

            return new PublicPage<PublicGigDto>
            {
                TotalCount = found.Count,
                Items = page.Where(x => gigs.ContainsKey(x.Id)).Select(x =>
                {
                    var dto = gigs[x.Id];
                    dto.DistanceKm = Math.Round(x.Km, 1);
                    return dto;
                }).ToList()
            };
        }

        public async Task<PublicGigDetailsDto> GetGigAsync(Guid id)
        {
            using var _ = _access.RunAsSystem();

            var gig = await VisibleGigs().FirstOrDefaultAsync(e => e.Id == id)
                ?? throw new UserFriendlyException("This gig is not available any more.");

            var entryTypes = await _entryTypeRepository.GetAll()
                .Where(t => t.Event.Id == id)
                .OrderBy(t => t.Price)
                .ToListAsync();
            var artists = await _artistRepository.GetAll().Where(a => a.Event.Id == id).ToListAsync();
            var now = Clock.Now;
            var discounts = await _discountRepository.GetAll()
                .Where(d => d.Event.Id == id && (d.ValidUntil == null || d.ValidUntil >= now))
                .OrderBy(d => d.ValidFrom)
                .ToListAsync();

            var address = gig.Club.Address;
            var dto = new PublicGigDetailsDto
            {
                Description = gig.Description,
                DressCode = Label(gig.DressCode),
                Address = FullAddress(address),
                Latitude = address?.Latitude,
                Longitude = address?.Longitude,
                LastEntryTime = gig.LastEntryTime,
                MaleRatio = gig.MaleRatio,
                FemaleRatio = gig.FemaleRatio,
                Capacity = gig.Capacity,
                GuestsInside = gig.StartDateTime <= now ? gig.LiveMaleCount + gig.LiveFemaleCount : null,
                Going = await _plannedRepository.GetAll().CountAsync(p => p.Event.Id == id),
                LineUp = InOrder(artists).Select(a => new PublicArtistDto
                {
                    Name = a.Name,
                    SetTime = a.SetTime,
                    IsHeadliner = a.IsHeadliner,
                    Link = a.Link,
                    PhotoUrl = a.Photo != null ? $"{ImagePath}/GetArtistPhoto?id={a.Id}" : null,
                    PhotoX = a.PhotoX,
                    PhotoY = a.PhotoY
                }).ToList(),
                EntryTypes = entryTypes.Select(t => new PublicEntryTypeDto
                {
                    Name = t.Name,
                    Description = t.Description,
                    Price = t.Price,
                    SoldOut = t.AvailableQuantity <= 0,
                    FromTime = t.FromTime,
                    UntilTime = t.UntilTime
                }).ToList(),
                Discounts = discounts.Select(d => new PublicDiscountDto
                {
                    Name = d.DiscountType,
                    Description = d.Description,
                    Value = d.DiscountValue,
                    IsPercentage = d.ValueType == RefListDiscountValueType.Percentage,
                    ValidFrom = d.ValidFrom,
                    ValidUntil = d.ValidUntil
                }).ToList()
            };
            Fill(dto, gig, entryTypes, artists);
            return dto;
        }

        public async Task<PublicPage<PublicClubDto>> GetClubsAsync(PublicPageInput input)
        {
            using var _ = _access.RunAsSystem();

            var query = VisibleClubs();
            if (input.Ids is { Count: > 0 } ids)
                query = query.Where(c => ids.Contains(c.Id));
            if (!string.IsNullOrWhiteSpace(input.Search))
            {
                var search = input.Search.Trim().ToLowerInvariant();
                query = query.Where(c => c.Name.ToLower().Contains(search)
                                         || c.Address.Suburb.ToLower().Contains(search)
                                         || c.Address.Town.ToLower().Contains(search));
            }

            var totalCount = await query.CountAsync();
            var clubs = await query
                .OrderBy(c => c.Name)
                .Skip(input.SkipCount).Take(input.MaxResultCount)
                .ToListAsync();

            return new PublicPage<PublicClubDto>
            {
                TotalCount = totalCount,
                Items = clubs.Select(c => Fill(new PublicClubDto(), c)).ToList()
            };
        }

        public async Task<PublicClubDetailsDto> GetClubAsync(Guid id)
        {
            using var _ = _access.RunAsSystem();

            var club = await VisibleClubs().FirstOrDefaultAsync(c => c.Id == id)
                ?? throw new UserFriendlyException("This club is not available any more.");

            return Fill(new PublicClubDetailsDto
            {
                Description = club.Description,
                Address = FullAddress(club.Address),
                Email = club.Email,
                Phone = club.Phone,
                Website = club.Website,
                OpeningTime = club.OpeningTime,
                ClosingTime = club.ClosingTime,
                DressCode = Label(club.DressCode),
                HasParking = club.HasParking,
                HasVipArea = club.HasVipArea,
                FacebookLink = club.FacebookLink,
                InstagramLink = club.InstagramLink,
                TwitterLink = club.TwitterLink,
                TiktokLink = club.TiktokLink
            }, club);
        }

        /// <summary>
        /// Clubs around a place, nearest first, each with its next gigs. Only clubs with a map position can be found.
        /// The customer's location is used for this one search and is not saved.
        /// </summary>
        [HttpPost] // A location must not end up in web server logs, which keep the address of every GET
        public async Task<List<PublicClubDto>> FindClubsNearAsync(ClubsNearInput input)
        {
            input.Check();
            using var _ = _access.RunAsSystem();

            var area = new SearchArea(input);
            decimal south = area.South, north = area.North, west = area.West, east = area.East;

            var clubs = (await VisibleClubs()
                    .Where(c => c.Address.Latitude >= south && c.Address.Latitude <= north
                                && c.Address.Longitude >= west && c.Address.Longitude <= east)
                    .ToListAsync())
                .Select(club => (Club: club, Km: area.KmTo(club.Address.Latitude!.Value, club.Address.Longitude!.Value)))
                .Where(x => x.Km <= area.RadiusKm)
                .OrderBy(x => x.Km)
                .Take(MaxClubsNear)
                .ToList();

            var clubIds = clubs.Select(x => x.Club.Id).ToList();
            var gigs = clubIds.Count == 0
                ? []
                : await VisibleGigs().Where(e => clubIds.Contains(e.Club.Id)).OrderBy(e => e.StartDateTime).ToListAsync();
            var nextGigs = (await ToGigsAsync(gigs.GroupBy(e => e.Club.Id).SelectMany(g => g.Take(GigsPerClub)).ToList()))
                .ToLookup(g => g.ClubId);

            return clubs.Select(x =>
            {
                var dto = Fill(new PublicClubDto(), x.Club);
                dto.DistanceKm = Math.Round(x.Km, 1);
                dto.NextGigs = nextGigs[x.Club.Id].ToList();
                return dto;
            }).ToList();
        }

        public async Task<IActionResult> GetGigImageAsync(Guid id)
        {
            using var _ = _access.RunAsSystem();
            return await PictureAsync((await VisibleGigs().FirstOrDefaultAsync(e => e.Id == id))?.Image);
        }

        public async Task<IActionResult> GetArtistPhotoAsync(Guid id)
        {
            using var _ = _access.RunAsSystem();
            var artist = await _artistRepository.GetAll().FirstOrDefaultAsync(a => a.Id == id && VisibleGigs().Any(e => e.Id == a.Event.Id));
            return await PictureAsync(artist?.Photo);
        }

        public async Task<IActionResult> GetClubLogoAsync(Guid id)
        {
            using var _ = _access.RunAsSystem();
            return await PictureAsync((await VisibleClubs().FirstOrDefaultAsync(c => c.Id == id))?.Logo);
        }

        public async Task<IActionResult> GetClubCoverAsync(Guid id)
        {
            using var _ = _access.RunAsSystem();
            return await PictureAsync((await VisibleClubs().FirstOrDefaultAsync(c => c.Id == id))?.CoverImage);
        }

        private IQueryable<Event> VisibleGigs()
        {
            var now = Clock.Now;
            return _eventRepository.GetAll()
                .Where(e => e.Status == RefListEventStatus.Published && e.EndDateTime >= now && e.Club.IsActive && !e.Club.IsDeleted);
        }

        private IQueryable<Event> FindGigs(PublicGigsInput input)
        {
            var query = VisibleGigs();
            if (input.ClubId is { } clubId)
                query = query.Where(e => e.Club.Id == clubId);
            if (input.Ids is { Count: > 0 } ids)
                query = query.Where(e => ids.Contains(e.Id));
            if (input.ClubIds is { Count: > 0 } clubIds)
                query = query.Where(e => clubIds.Contains(e.Club.Id));
            if (input.Genre is { } genre)
                query = query.Where(e => e.Genre == genre);
            if (input.From is { } from)
                query = query.Where(e => e.EndDateTime >= from);
            if (input.To is { } to)
                query = query.Where(e => e.StartDateTime < to);
            if (!string.IsNullOrWhiteSpace(input.Search))
            {
                var search = input.Search.Trim().ToLowerInvariant();
                query = query.Where(e => e.Name.ToLower().Contains(search)
                                         || e.Club.Name.ToLower().Contains(search)
                                         || _artistRepository.GetAll().Any(a => a.Event.Id == e.Id && a.Name.ToLower().Contains(search))
                                         || e.Club.Address.Suburb.ToLower().Contains(search)
                                         || e.Club.Address.Town.ToLower().Contains(search));
            }

            return query;
        }

        private IQueryable<Club> VisibleClubs() => _clubRepository.GetAll().Where(c => c.IsActive);

        /// <summary>How many customers say they are going to each of these events.</summary>
        private async Task<Dictionary<Guid, int>> CountGoingAsync(List<Guid> ids) =>
            (await _plannedRepository.GetAll()
                .Where(p => ids.Contains(p.Event.Id))
                .GroupBy(p => p.Event.Id)
                .Select(g => new { g.Key, Count = g.Count() })
                .ToListAsync())
            .ToDictionary(x => x.Key, x => x.Count);

        private async Task<List<PublicGigDto>> ToGigsAsync(List<Event> gigs)
        {
            var ids = gigs.Select(e => e.Id).ToList();
            if (ids.Count == 0)
                return [];

            var entryTypes = (await _entryTypeRepository.GetAll().Where(t => ids.Contains(t.Event.Id)).ToListAsync())
                .ToLookup(t => t.Event.Id);
            var artists = (await _artistRepository.GetAll().Where(a => ids.Contains(a.Event.Id)).ToListAsync())
                .ToLookup(a => a.Event.Id);
            var going = await CountGoingAsync(ids);

            return gigs.Select(gig =>
            {
                var dto = new PublicGigDto { Going = going.GetValueOrDefault(gig.Id) };
                Fill(dto, gig, entryTypes[gig.Id].ToList(), artists[gig.Id]);
                return dto;
            }).ToList();
        }

        /// <summary>Headliners first, then by the time of their set.</summary>
        private static IEnumerable<Artist> InOrder(IEnumerable<Artist> artists) => artists
            .OrderByDescending(a => a.IsHeadliner)
            .ThenBy(a => a.SetTime is { } time && a.Event.StartDateTime is { } start ? EventHours.SinceStart(start, time) : TimeSpan.MaxValue)
            .ThenBy(a => a.Name);

        private static bool HasPassed(EntryType type, Event gig) =>
            type.UntilTime is { } until
            && gig.StartDateTime is { } start
            && start + EventHours.SinceStart(start, until) <= Clock.Now;

        private static void Fill(PublicGigDto dto, Event gig, IReadOnlyCollection<EntryType> entryTypes, IEnumerable<Artist> artists)
        {
            dto.Id = gig.Id;
            dto.Name = gig.Name;
            dto.StartDateTime = gig.StartDateTime;
            dto.EndDateTime = gig.EndDateTime;
            dto.Genre = Label(gig.Genre);
            dto.AgeRestriction = Label(gig.AgeRestriction);
            dto.ImageUrl = gig.Image != null ? $"{ImagePath}/GetGigImage?id={gig.Id}" : gig.ImageUrl;
            var cheapest = entryTypes.Where(t => t.AvailableQuantity > 0 && !HasPassed(t, gig)).MinBy(t => t.Price);
            dto.PriceFrom = cheapest?.Price;
            dto.PriceUntil = cheapest?.UntilTime;
            dto.SoldOut = entryTypes.Count > 0 && entryTypes.All(t => t.AvailableQuantity <= 0);
            dto.Artists = InOrder(artists).Select(a => a.Name).ToList();
            dto.ClubId = gig.Club.Id;
            dto.ClubName = gig.Club.Name;
            dto.Suburb = gig.Club.Address?.Suburb;
            dto.Town = gig.Club.Address?.Town;
        }

        private static T Fill<T>(T dto, Club club) where T : PublicClubDto
        {
            dto.Id = club.Id;
            dto.Name = club.Name;
            dto.Suburb = club.Address?.Suburb;
            dto.Town = club.Address?.Town;
            dto.Province = Label(club.Province);
            dto.LogoUrl = club.Logo != null ? $"{ImagePath}/GetClubLogo?id={club.Id}" : club.LogoUrl;
            dto.CoverImageUrl = club.CoverImage != null ? $"{ImagePath}/GetClubCover?id={club.Id}" : club.CoverImageUrl;
            dto.Latitude = club.Address?.Latitude;
            dto.Longitude = club.Address?.Longitude;
            return dto;
        }

        private static string? FullAddress(Address? address)
        {
            if (address == null)
                return null;
            var parts = new[] { address.AddressLine1, address.AddressLine2, address.AddressLine3, address.Suburb, address.Town };
            return string.Join(", ", parts.Where(p => !string.IsNullOrWhiteSpace(p)).Select(p => p!.Trim()));
        }

        /// <summary>The text of a pick-list value, e.g. "Hip hop" for HipHop.</summary>
        private static string? Label<T>(T? value) where T : struct, Enum =>
            value is { } item
                ? typeof(T).GetField(item.ToString())?.GetCustomAttribute<DisplayAttribute>()?.Name ?? item.ToString()
                : null;

        private async Task<IActionResult> PictureAsync(StoredFile? file)
        {
            // Only real pictures: anything else could run as a web page in the customer's browser.
            var contentType = System.IO.Path.GetExtension(file?.FileName)?.ToLowerInvariant() switch
            {
                ".jpg" or ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                ".webp" => "image/webp",
                _ => null
            };
            if (file == null || contentType == null)
                return new NotFoundResult();

            return new FileStreamResult(await _fileService.GetStreamAsync(file), contentType);
        }
    }
}
