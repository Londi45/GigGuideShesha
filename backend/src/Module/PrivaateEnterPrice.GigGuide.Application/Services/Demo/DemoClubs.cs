using PrivaateEnterPrice.GigGuide.Domain.Domain;
using System;
using System.Collections.Generic;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Demo
{
    /// <summary>
    /// Clubs, artists and gigs to show what Gig Guide looks like when it is full. All of them are invented; only the
    /// streets and towns exist.
    /// </summary>
    public static class DemoClubs
    {
        public static List<DemoClub> All(DateTime today) => [.. InDetail(today), .. MoreDemoClubs.All()];

        private static List<DemoClub> InDetail(DateTime today)
        {
            var newYearsEve = (new DateTime(today.Year, 12, 31) - today.Date).Days;

            return
            [
                new("velvet-taxi", "Velvet Taxi", "Juta Street", "Braamfontein", "Johannesburg", RefListProvince.Gauteng, -26.1935m, 28.0349m)
                {
                    Description = "A long red room, one very loud sound system and the best people-watching in Braam. Amapiano on the main floor, old-school kwaito in the back seat.",
                    Closes = 4,
                    HasVipArea = true,
                    Capacity = 450,
                    Gigs =
                    [
                        new("gig-taxi", "Back Seat Amapiano", 0, 0, 7, RefListMusicGenre.Amapiano)
                        {
                            Description = "Log drums from the first minute to the last. Come early, the queue does not lie.",
                            Inside = (138, 151), MenPercent = 45,
                            Artists = [("Auntie Bassline", 23), ("Sub Zero Sipho", 21), ("Pap & Vinyl", 19)],
                            Prices = [new("General", 120, 60), new("VIP table for six", 1800, 3, Includes: "Two bottles and your own host")],
                            Specials = [new("Half-price cocktails", 50)]
                        },
                        new("gig-cassette", "Kwaito Never Left", 5, 19, 7, RefListMusicGenre.Kwaito)
                        {
                            Description = "The tapes your older cousin would not lend you. Bucket hats welcome.",
                            LastEntry = 24, Artists = [("Kwaito Grandpa", 22), ("Gogo Groove", 20)],
                            Prices = [new("Early", 0, 80, Until: 21), new("General", 90, 200, From: 21)],
                            Specials = [new("Quarts for less", 15, 19, 21, false)]
                        },
                        // One of every kind, to walk through as this club's owner
                        new("gig-decks", "Secret Garage Party", 9, 21, 7, RefListMusicGenre.House)
                        {
                            Description = "Still working on this one.", Status = RefListEventStatus.Draft
                        },
                        new("gig-bolt-b", "Power Cut Party", 3, 20, 7, RefListMusicGenre.Gqom)
                        {
                            Description = "Candles instead of lasers.", Status = RefListEventStatus.Cancelled,
                            Artists = [("DJ Load Shed", 23)], Prices = [new("General", 80, 200)]
                        },
                        new("gig-boombox", "Boombox Birthday", -6, 19, 8, RefListMusicGenre.HipHop)
                        {
                            Description = "Five years of Velvet Taxi.", Status = RefListEventStatus.Completed, Inside = (188, 203),
                            Artists = [("Pap & Vinyl", 23), ("Gogo Groove", 21)], Prices = [new("General", 100, 0)]
                        },
                        new("gig-disco-b", "Red Room Disco", -13, 20, 7, RefListMusicGenre.Pop)
                        {
                            Description = "All red, all night.", Status = RefListEventStatus.Completed, Inside = (142, 176),
                            Artists = [("Neon Nomvula", 23)], Prices = [new("General", 90, 24)]
                        }
                    ]
                },
                new("roof-27", "Roof 27", "Fox Street", "Maboneng", "Johannesburg", RefListProvince.Gauteng, -26.2045m, 28.0587m)
                {
                    Description = "Twenty-seven floors up, with the whole city underneath. Sundowners first, dancing after.",
                    Opens = 15,
                    HasParking = true,
                    HasVipArea = true,
                    Capacity = 300,
                    Gigs =
                    [
                        new("gig-skyline", "Sundown Sessions", 1, 16, 8, RefListMusicGenre.House)
                        {
                            Description = "Soulful house while the sun goes down behind the towers. Bring a jacket for later.",
                            LastEntry = 22, Artists = [("Thandi & the Skyline", 19), ("Pap & Vinyl", 17)],
                            Prices = [new("Before 18:00", 0, 100, Until: 18), new("From 18:00", 150, 120, From: 18)],
                            Specials = [new("Two-for-one spritz", 50, 16, 18)]
                        },
                        new("gig-fireworks", "Midnight Over Jozi", newYearsEve, 20, 8, RefListMusicGenre.Mixed)
                        {
                            Description = "Every firework in the city, seen from above. Bubbly for everybody at midnight.",
                            LastEntry = 23, Age = RefListAgeRestriction.Over21,
                            Artists = [("Neon Nomvula", 24), ("Thandi & the Skyline", 22), ("Sub Zero Sipho", 20)],
                            Prices = [new("Early bird", 350, 0), new("General", 450, 40), new("Skyline table for eight", 6500, 2, Includes: "Front row, bubbly and platters")]
                        }
                    ]
                },
                new("kwa-moonlight", "Kwa-Moonlight", "Vilakazi Street", "Orlando West", "Soweto", RefListProvince.Gauteng, -26.2385m, 27.9087m)
                {
                    Description = "Shisanyama by day, dance floor by moonlight. Families until six, then the volume goes up.",
                    Opens = 12,
                    DressCode = RefListDressCode.Casual,
                    HasParking = true,
                    Capacity = 600,
                    Gigs =
                    [
                        new("gig-speakers", "Shisa Session", 0, 14, 9, RefListMusicGenre.Afrobeats)
                        {
                            Description = "Meat on the fire, Afrobeats on the speakers and plastic chairs for everybody.",
                            Age = RefListAgeRestriction.AllAges, Artists = [("Gogo Groove", 19), ("The Vuvuzela Quartet", 16)],
                            Prices = [new("Entry", 50, 300)],
                            Specials = [new("Plate for two", 40, 14, 17, false)]
                        },
                        new("gig-bolt", "Gqom Thunder", 6, 20, 8, RefListMusicGenre.Gqom)
                        {
                            Description = "It gets loud. It gets sweaty. Nobody has ever complained.",
                            LastEntry = 25, MenPercent = 55, Artists = [("Sub Zero Sipho", 24), ("DJ Load Shed", 22)],
                            Prices = [new("Before 22:00", 60, 150, Until: 22), new("General", 100, 250, From: 22)]
                        }
                    ]
                },
                new("salt-room", "The Salt Room", "Florida Road", "Morningside", "Durban", RefListProvince.KwaZuluNatal, -29.8277m, 31.0146m)
                {
                    Description = "Sea air, ceiling fans and a sprung wooden floor. Durban's place for people who really dance.",
                    HasParking = true,
                    Capacity = 280,
                    Gigs =
                    [
                        new("gig-palms", "Beach Bag Party", 5, 17, 9, RefListMusicGenre.Gqom)
                        {
                            Description = "Straight from the sand to the floor. Sandals are fine until eight.",
                            Artists = [("DJ Load Shed", 23), ("Lerato Low Key", 20)],
                            Prices = [new("Sandy feet", 0, 60, Until: 20), new("General", 110, 160, From: 20)],
                            Specials = [new("Bunny and a beer", 30, 17, 19, false)]
                        },
                        new("gig-mic", "Slow Hour", 3, 19, 5, RefListMusicGenre.RnB)
                        {
                            Description = "R&B with the lights low. One microphone, four voices, no phones on the front tables.",
                            MenPercent = 40, Artists = [("Lerato Low Key", 21)],
                            Prices = [new("Seat", 140, 45), new("Front table for two", 420, 4)]
                        }
                    ]
                },
                new("harbour-hum", "Harbour & Hum", "Bree Street", "City Centre", "Cape Town", RefListProvince.WesternCape, -33.9205m, 18.4190m)
                {
                    Description = "An old sail loft with lasers in the rafters. Electronic nights that end when the harbour wakes up.",
                    Opens = 20,
                    Closes = 5,
                    HasVipArea = true,
                    Capacity = 500,
                    Gigs =
                    [
                        new("gig-waves", "Low Frequency", 6, 21, 8, RefListMusicGenre.Electronic)
                        {
                            Description = "Deep, slow and very precise. The sound engineer gets top billing for a reason.",
                            LastEntry = 26, Artists = [("Neon Nomvula", 25), ("Table Bay Static", 22)],
                            Prices = [new("First release", 130, 0), new("Second release", 180, 90)]
                        },
                        new("gig-disco", "Mirrorball", 2, 20, 7, RefListMusicGenre.Pop)
                        {
                            Description = "Every song you pretend not to know the words to.",
                            MenPercent = 40, Artists = [("The Vuvuzela Quartet", 22)],
                            Prices = [new("General", 100, 220), new("In something shiny", 60, 100)]
                        }
                    ]
                },
                new("jacaranda", "Jacaranda Social", "Burnett Street", "Hatfield", "Pretoria", RefListProvince.Gauteng, -25.7487m, 28.2380m)
                {
                    Description = "A courtyard full of string lights under one enormous tree. Students, professors, everybody.",
                    Opens = 11,
                    DressCode = RefListDressCode.Casual,
                    HasParking = true,
                    Capacity = 350,
                    Gigs =
                    [
                        new("gig-vinyl", "Crate Diggers", 4, 18, 6, RefListMusicGenre.HipHop)
                        {
                            Description = "Hip hop on vinyl only. Bring one record and it might get played.",
                            Artists = [("Pap & Vinyl", 21), ("Table Bay Static", 19)],
                            Prices = [new("Entry", 70, 180), new("With a record under your arm", 40, 40)]
                        },
                        new("gig-guitar", "Loud in the Courtyard", 12, 18, 6, RefListMusicGenre.Rock)
                        {
                            Description = "Three bands, one tree, no roof.",
                            Age = RefListAgeRestriction.Over16, MenPercent = 55,
                            Artists = [("The Potholes", 21), ("Afrikaans vir Beginners", 19)],
                            Prices = [new("Entry", 80, 250)]
                        }
                    ]
                },
                new("low-tide", "Low Tide Jazz Cellar", "Main Road", "Kalk Bay", "Cape Town", RefListProvince.WesternCape, -34.1290m, 18.4490m)
                {
                    Description = "Forty chairs, candles and a piano that has heard everything. Book a seat, stay for the second set.",
                    Closes = 24,
                    DressCode = RefListDressCode.Formal,
                    Capacity = 60,
                    Gigs =
                    [
                        new("gig-piano", "Blue Candle Trio", 1, 19, 4, RefListMusicGenre.Jazz)
                        {
                            Description = "Piano, double bass and brushes. The second set is the good one, but do not tell the first.",
                            Age = RefListAgeRestriction.AllAges, Artists = [("Blue Candle Trio", 20)],
                            Prices = [new("Seat", 160, 12), new("Bar stool", 90, 5)]
                        }
                    ]
                },
                new("ember-yard", "Ember Yard", "Maude Street", "Sandown", "Sandton", RefListProvince.Gauteng, -26.1070m, 28.0567m)
                {
                    Description = "Fire pits, white linen and a door that means it. Dress up, it is worth it.",
                    Closes = 3,
                    DressCode = RefListDressCode.AllWhite,
                    HasParking = true,
                    HasVipArea = true,
                    Capacity = 400,
                    Gigs =
                    [
                        new("gig-moon", "White Linen Night", newYearsEve + 2, 18, 9, RefListMusicGenre.Amapiano)
                        {
                            Description = "All white, all night. The fires are lit at seven.",
                            Age = RefListAgeRestriction.Over21, LastEntry = 23, MenPercent = 45,
                            Artists = [("Auntie Bassline", 24), ("Neon Nomvula", 22), ("Gogo Groove", 20)],
                            Prices = [new("Ladies before 20:00", 0, 80, Until: 20), new("General", 250, 140), new("Fire pit for ten", 9000, 1, Includes: "Your own fire, host and platters")],
                            Specials = [new("Welcome drink on us", 100, 18, 19)]
                        },
                        new("gig-choir", "Best Hats Brunch", 7, 11, 5, RefListMusicGenre.Gospel)
                        {
                            Description = "A choir of thirty, brunch for two hundred. Hats encouraged.",
                            Age = RefListAgeRestriction.AllAges, MenPercent = 45, Artists = [("The Maude Street Choir", 12)],
                            Prices = [new("Brunch and choir", 320, 90)]
                        }
                    ]
                }
            ];
        }
    }
}
