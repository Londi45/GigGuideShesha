using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Venues.Dtos
{
    /// <summary>Same field names as the Java app, so the n8n workflow keeps working. Extra fields are ignored.</summary>
    public class VenueBatch
    {
        [Required, MinLength(1), MaxLength(100)]
        public List<Venue>? Clubs { get; set; }
    }

    public class Venue
    {
        [Required]
        public string? ClubName { get; set; }
        public string? Description { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Website { get; set; }
        public string? LogoUrl { get; set; }
        public string? CoverImageUrl { get; set; }
        public string? OpeningHours { get; set; }
        public string? ClosingHours { get; set; }
        public bool HasParking { get; set; }
        public bool HasVIPArea { get; set; }
        public int? Capacity { get; set; }
        public string? AddressLocation { get; set; }
        public string? City { get; set; }
        public string? Province { get; set; }
        public decimal? Latitude { get; set; }
        public decimal? Longitude { get; set; }
        public string? FacebookLink { get; set; }
        public string? InstagramLink { get; set; }
        public string? TwitterLink { get; set; }
        public string? TiktokLink { get; set; }
    }
}
