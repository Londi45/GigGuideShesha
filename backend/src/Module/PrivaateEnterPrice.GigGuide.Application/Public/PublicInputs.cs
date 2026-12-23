using PrivaateEnterPrice.GigGuide.Domain.Domain;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Application.Public
{
    // The limits are in the setters because Shesha does not run the validation attributes on GET requests.
    public class PublicPageInput
    {
        private const int MaxPageSize = 50;
        private int _skipCount;
        private int _maxResultCount = 20;

        public int SkipCount
        {
            get => _skipCount;
            set => _skipCount = Math.Max(0, value);
        }

        public int MaxResultCount
        {
            get => _maxResultCount;
            set => _maxResultCount = Math.Clamp(value, 1, MaxPageSize);
        }

        /// <summary>Matches names, suburbs and towns.</summary>
        public string? Search { get; set; }
    }

    public class PublicGigsInput : PublicPageInput
    {
        public Guid? ClubId { get; set; }
        public RefListMusicGenre? Genre { get; set; }

        /// <summary>Gigs that are still on at or after this time. Never earlier than now.</summary>
        public DateTime? From { get; set; }

        /// <summary>Gigs that start before this time.</summary>
        public DateTime? To { get; set; }
    }

    public class ClubsNearInput
    {
        [Required, Range(-90d, 90d)]
        public double? Latitude { get; set; }

        [Required, Range(-180d, 180d)]
        public double? Longitude { get; set; }

        [Range(1d, 200d)]
        public double RadiusKm { get; set; } = 25;
    }
}
