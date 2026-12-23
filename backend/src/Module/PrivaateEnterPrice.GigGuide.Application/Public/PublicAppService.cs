using Abp.Domain.Repositories;
using Abp.Timing;
using Abp.UI;
using Microsoft.AspNetCore.Mvc;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Common;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Access;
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

namespace PrivaateEnterPrice.GigGuide.Application.Public
{
    /// <summary>
    /// For customers, who do not sign in. Read-only: published gigs that have not ended, and active clubs.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AllowAnonymous)]
    public class PublicAppService : SheshaAppServiceBase
    {
        private const int MaxClubsNear = 50;
        private const int GigsPerClub = 3;
        private const string ImagePath = "/api/services/GigGuide/Public";

        private readonly IRepository<Event, Guid> _eventRepository;
        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly IRepository<EntryType, Guid> _entryTypeRepository;
        private readonly IRepository<Discount, Guid> _discountRepository;
        private readonly IStoredFileService _fileService;
        private readonly IGigGuideAccess _access;

        public PublicAppService(
            IRepository<Event, Guid> eventRepository,
            IRepository<Club, Guid> clubRepository,
            IRepository<EntryType, Guid> entryTypeRepository,
            IRepository<Discount, Guid> discountRepository,
            IStoredFileService fileService,
            IGigGuideAccess access)
        {
            _eventRepository = eventRepository;
            _clubRepository = clubRepository;
            _entryTypeRepository = entryTypeRepository;
            _discountRepository = discountRepository;
            _fileService = fileService;
            _access = access;
        }

        public async Task<PublicPage<PublicGigDto>> GetGigsAsync(PublicGigsInput input)
        {
            using var _ = _access.RunAsSystem();

            var query = VisibleGigs();
            if (input.ClubId is { } clubId)
                query = query.Where(e => e.Club.Id == clubId);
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
                                         || e.Club.Address.Suburb.ToLower().Contains(search)
                                         || e.Club.Address.Town.ToLower().Contains(search));
            }

            var totalCount = await query.CountAsync();
            var gigs = await query
                .OrderBy(e => e.StartDateTime).ThenBy(e => e.Name)
                .Skip(input.SkipCount).Take(input.MaxResultCount)
                .ToListAsync();

            return new PublicPage<PublicGigDto> { TotalCount = totalCount, Items = await ToGigsAsync(gigs) };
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
                EntryTypes = entryTypes.Select(t => new PublicEntryTypeDto
                {
                    Name = t.Name,
                    Description = t.Description,
                    Price = t.Price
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
            Fill(dto, gig, entryTypes.Count > 0 ? entryTypes[0].Price : null);
            return dto;
        }

        public async Task<PublicPage<PublicClubDto>> GetClubsAsync(PublicPageInput input)
        {
            using var _ = _access.RunAsSystem();

            var query = VisibleClubs();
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
                CoverImageUrl = club.CoverImage != null ? $"{ImagePath}/GetClubCover?id={club.Id}" : club.CoverImageUrl,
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

            var latitude = input.Latitude!.Value;
            var longitude = input.Longitude!.Value;

            // The database narrows it down to a square, then the exact distance is worked out here.
            var (latitudeDegrees, longitudeDegrees) = Distance.DegreesAround(latitude, input.RadiusKm);
            var south = (decimal)(latitude - latitudeDegrees);
            var north = (decimal)(latitude + latitudeDegrees);
            var west = (decimal)(longitude - longitudeDegrees);
            var east = (decimal)(longitude + longitudeDegrees);

            var clubs = (await VisibleClubs()
                    .Where(c => c.Address.Latitude >= south && c.Address.Latitude <= north
                                && c.Address.Longitude >= west && c.Address.Longitude <= east)
                    .ToListAsync())
                .Select(club => (Club: club, Km: Distance.InKm(
                    latitude, longitude, (double)club.Address.Latitude!.Value, (double)club.Address.Longitude!.Value)))
                .Where(x => x.Km <= input.RadiusKm)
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

        private IQueryable<Club> VisibleClubs() => _clubRepository.GetAll().Where(c => c.IsActive);

        private async Task<List<PublicGigDto>> ToGigsAsync(List<Event> gigs)
        {
            var ids = gigs.Select(e => e.Id).ToList();
            var prices = ids.Count == 0
                ? []
                : (await _entryTypeRepository.GetAll()
                        .Where(t => ids.Contains(t.Event.Id))
                        .Select(t => new { EventId = t.Event.Id, t.Price })
                        .ToListAsync())
                    .GroupBy(t => t.EventId)
                    .ToDictionary(g => g.Key, g => g.Min(t => t.Price));

            return gigs.Select(gig =>
            {
                var dto = new PublicGigDto();
                Fill(dto, gig, prices.GetValueOrDefault(gig.Id));
                return dto;
            }).ToList();
        }

        private static void Fill(PublicGigDto dto, Event gig, decimal? priceFrom)
        {
            dto.Id = gig.Id;
            dto.Name = gig.Name;
            dto.StartDateTime = gig.StartDateTime;
            dto.EndDateTime = gig.EndDateTime;
            dto.Genre = Label(gig.Genre);
            dto.AgeRestriction = Label(gig.AgeRestriction);
            dto.ImageUrl = gig.Image != null ? $"{ImagePath}/GetGigImage?id={gig.Id}" : gig.ImageUrl;
            dto.PriceFrom = priceFrom;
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
