using System;
using System.Collections.Generic;

namespace PrivaateEnterPrice.GigGuide.Application.Public
{
    // Everything customers can see. Nothing leaves the public endpoints unless it is listed here.

    public class PublicPage<T>
    {
        public int TotalCount { get; set; }
        public List<T> Items { get; set; } = [];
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

        /// <summary>The cheapest entry type, or null when none is set up yet.</summary>
        public decimal? PriceFrom { get; set; }

        public Guid ClubId { get; set; }
        public string? ClubName { get; set; }
        public string? Suburb { get; set; }
        public string? Town { get; set; }
    }

    public class PublicGigDetailsDto : PublicGigDto
    {
        public string? Description { get; set; }
        public string? DressCode { get; set; }
        public string? Address { get; set; }
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }
        public List<PublicEntryTypeDto> EntryTypes { get; set; } = [];
        public List<PublicDiscountDto> Discounts { get; set; } = [];
    }

    public class PublicEntryTypeDto
    {
        public string? Name { get; set; }
        public string? Description { get; set; }
        public decimal? Price { get; set; }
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
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }

        /// <summary>Set only by GetClubsNear.</summary>
        public double? DistanceKm { get; set; }

        /// <summary>The next few gigs. Set only by GetClubsNear.</summary>
        public List<PublicGigDto>? NextGigs { get; set; }
    }

    public class PublicClubDetailsDto : PublicClubDto
    {
        public string? Description { get; set; }
        public string? Address { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Website { get; set; }
        public string? CoverImageUrl { get; set; }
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
