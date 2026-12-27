using PrivaateEnterPrice.GigGuide.Domain.Domain;
using System;
using System.Collections.Generic;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Demo
{
    /// <summary>An invented club. The pictures are in the Pictures folder.</summary>
    public record DemoClub(string Key, string Name, string Street, string Suburb, string Town, RefListProvince Province, decimal Latitude, decimal Longitude)
    {
        public string Description { get; init; } = "";
        public string Cover { get; init; } = $"club-{Key}";
        public int Opens { get; init; } = 18;
        public int Closes { get; init; } = 2;
        public RefListDressCode DressCode { get; init; } = RefListDressCode.SmartCasual;
        public bool HasParking { get; init; }
        public bool HasVipArea { get; init; }
        public int Capacity { get; init; } = 250;
        public List<DemoGig> Gigs { get; init; } = [];
    }

    /// <param name="Day">Days from today, below zero for a gig that is over</param>
    /// <param name="Starts">Hour of the day</param>
    public record DemoGig(string Picture, string Name, int Day, int Starts, int Hours, RefListMusicGenre Genre)
    {
        public string Description { get; init; } = "";
        public RefListAgeRestriction Age { get; init; } = RefListAgeRestriction.Over18;
        public int MenPercent { get; init; } = 50;
        public int? LastEntry { get; init; }

        public RefListEventStatus Status { get; init; } = RefListEventStatus.Published;

        /// <summary>
        /// This many men and women came in. A published gig with this has started an hour ago, whatever the time is.
        /// </summary>
        public (int Men, int Women)? Inside { get; init; }

        /// <summary>The first one is the headliner. Hour is when the set starts.</summary>
        public (string Name, int Hour)[] Artists { get; init; } = [];
        public DemoPrice[] Prices { get; init; } = [];
        public DemoSpecial[] Specials { get; init; } = [];
    }

    public record DemoPrice(string Name, decimal Price, int Left = 100, int? From = null, int? Until = null, string? Includes = null);

    public record DemoSpecial(string Name, decimal Value, int? From = null, int? Until = null, bool IsPercentage = true);
}
