using PrivaateEnterPrice.GigGuide.Domain.Domain;
using System;
using System.Collections.Generic;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Public.Dtos
{
    // Everything customers can see. Nothing leaves the public endpoints unless it is listed here.

    public class PublicPage<T>
    {
        public int TotalCount { get; set; }
        public List<T> Items { get; set; } = [];
    }

    public class PublicGenreDto
    {
        public RefListMusicGenre Genre { get; set; }
        public int Gigs { get; set; }
    }

    public class PublicGigDto
    {
        public Guid Id { get; set; }
        public string? Name { get; set; }
        public DateTime? StartDateTime { get; set; }
        public DateTime? EndDateTime { get; set; }
        public string? Genre { get; set; }
        public string? AgeRestriction { get; set; }
        public string? ImageUrl { get; set; }

        /// <summary>The cheapest entry somebody can still get, or null when there is none.</summary>
        public decimal? PriceFrom { get; set; }

        /// <summary>PriceFrom is only for those who arrive before this time.</summary>
        public TimeSpan? PriceUntil { get; set; }

        /// <summary>There are entry types, and none is left.</summary>
        public bool SoldOut { get; set; }

        /// <summary>The names of who performs, headliners first.</summary>
        public List<string> Artists { get; set; } = [];

        /// <summary>How many customers say they are going. Never who.</summary>
        public int Going { get; set; }

        public Guid ClubId { get; set; }
        public string? ClubName { get; set; }
        public string? Suburb { get; set; }
        public string? Town { get; set; }

        /// <summary>Set only by FindGigsNear.</summary>
        public double? DistanceKm { get; set; }
    }

    public class PublicGigDetailsDto : PublicGigDto
    {
        public string? Description { get; set; }
        public string? DressCode { get; set; }
        public string? Address { get; set; }
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }
        public TimeSpan? LastEntryTime { get; set; }

        /// <summary>What the club plans, in percent. The real numbers of men and women are not public.</summary>
        public int? MaleRatio { get; set; }
        public int? FemaleRatio { get; set; }
        public int? Capacity { get; set; }

        /// <summary>How many people are inside. Empty until the event starts.</summary>
        public int? GuestsInside { get; set; }

        public List<PublicArtistDto> LineUp { get; set; } = [];
        public List<PublicEntryTypeDto> EntryTypes { get; set; } = [];
        public List<PublicDiscountDto> Discounts { get; set; } = [];
    }

    public class PublicArtistDto
    {
        public string? Name { get; set; }
        public TimeSpan? SetTime { get; set; }
        public bool IsHeadliner { get; set; }
        public string? Link { get; set; }
        public string? PhotoUrl { get; set; }

        /// <summary>The middle of the part of the photo that matters, from 0 to 1.</summary>
        public decimal? PhotoX { get; set; }
        public decimal? PhotoY { get; set; }
    }

    public class PublicEntryTypeDto
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public decimal? Price { get; set; }
        public bool SoldOut { get; set; }
        public TimeSpan? FromTime { get; set; }
        public TimeSpan? UntilTime { get; set; }
    }

    public class PublicDiscountDto
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public decimal? Value { get; set; }
        public bool IsPercentage { get; set; }
        public DateTime? ValidFrom { get; set; }
        public DateTime? ValidUntil { get; set; }
    }

    public class PublicClubDto
    {
        public Guid Id { get; set; }
        public string? Name { get; set; }
        public string? Suburb { get; set; }
        public string? Town { get; set; }
        public string? Province { get; set; }
        public string? LogoUrl { get; set; }
        public string? CoverImageUrl { get; set; }
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }

        /// <summary>Set only by FindClubsNear.</summary>
        public double? DistanceKm { get; set; }

        /// <summary>The next few gigs. Set only by FindClubsNear.</summary>
        public List<PublicGigDto>? NextGigs { get; set; }
    }

    public class PublicClubDetailsDto : PublicClubDto
    {
        public string? Description { get; set; }
        public string? Address { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Website { get; set; }
        public TimeSpan? OpeningTime { get; set; }
        public TimeSpan? ClosingTime { get; set; }
        public string? DressCode { get; set; }
        public bool HasParking { get; set; }
        public bool HasVipArea { get; set; }
        public string? FacebookLink { get; set; }
        public string? InstagramLink { get; set; }
        public string? TwitterLink { get; set; }
        public string? TiktokLink { get; set; }
    }
}
