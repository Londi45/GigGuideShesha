using PrivaateEnterPrice.GigGuide.Domain.Domain;
using System.Collections.Generic;
using System.Linq;
using static PrivaateEnterPrice.GigGuide.Domain.Domain.RefListMusicGenre;
using static PrivaateEnterPrice.GigGuide.Domain.Domain.RefListProvince;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Demo
{
    /// <summary>
    /// The rest of the country: 32 invented clubs that share a stock of nights. The same club always gets the same
    /// nights, spread over the coming month.
    /// </summary>
    public static class MoreDemoClubs
    {
        private const int GigsPerClub = 3;
        private const int DaysAhead = 30;

        private static readonly DemoClub[] Clubs =
        [
            new("paper-lantern", "Paper Lantern", "7th Street", "Melville", "Johannesburg", Gauteng, -26.1757m, 28.0080m) { Description = "A hundred paper lanterns and one stubborn DJ. The kitchen stays open as long as you do.", Capacity = 160 },
            new("loud-library", "The Loud Library", "Jorissen Street", "Braamfontein", "Johannesburg", Gauteng, -26.1922m, 28.0330m) { Description = "Books up to the ceiling, bass down to the basement. Shushing is not allowed.", Capacity = 220, DressCode = RefListDressCode.Casual },
            new("kasi-kaleidoscope", "Kasi Kaleidoscope", "Chris Hani Road", "Pimville", "Soweto", Gauteng, -26.2600m, 27.9000m) { Description = "Every wall a different colour, every night a different crowd.", Capacity = 500, HasParking = true },
            new("gold-dust", "Gold Dust Garage", "Commissioner Street", "Marshalltown", "Johannesburg", Gauteng, -26.2060m, 28.0400m) { Description = "An old parking garage with very good lights. Take the ramp, follow the sound.", Capacity = 700, Closes = 5, HasVipArea = true },
            new("tembisa-treble", "Tembisa Treble", "Andrew Mapheto Drive", "Tembisa", "Ekurhuleni", Gauteng, -25.9990m, 28.2260m) { Description = "Where half of the East Rand learned to dance and the other half pretends it did.", Capacity = 420, HasParking = true },
            new("halfway-hum", "Halfway Hum", "Old Pretoria Road", "Halfway House", "Midrand", Gauteng, -25.9890m, 28.1270m) { Description = "Exactly between two cities, so nobody has an excuse.", Capacity = 260, HasParking = true },
            new("mamelodi-mirage", "Mamelodi Mirage", "Tsamaya Avenue", "Mamelodi", "Pretoria", Gauteng, -25.7070m, 28.3700m) { Description = "Jazz on Sundays, everything else on every other day.", Capacity = 340, HasParking = true },
            new("brass-baboon", "The Brass Baboon", "Pretoria Road", "Rhodesfield", "Kempton Park", Gauteng, -26.1100m, 28.2290m) { Description = "Live brass, cold drinks and planes overhead that never quite drown out the trombone.", Capacity = 180 },
            new("riverboat", "Riverboat Rhythm", "Frikkie Meyer Boulevard", "Riverside", "Vanderbijlpark", Gauteng, -26.7030m, 27.8070m) { Description = "Not a boat, but close enough to the Vaal to hear the frogs between songs.", Capacity = 300, HasParking = true },
            new("copper-kettle", "Copper Kettle Club", "Lenchen Avenue", "Centurion Central", "Centurion", Gauteng, -25.8600m, 28.1890m) { Description = "A brewery with a dance floor, or the other way round, depending on the hour.", Capacity = 280, HasParking = true, HasVipArea = true },
            new("mango-moon", "Mango Moon", "Mahatma Gandhi Road", "Point", "Durban", KwaZuluNatal, -29.8660m, 31.0440m) { Description = "Warm wind, warm beer apologised for, and the harbour lights behind the DJ.", Capacity = 380, DressCode = RefListDressCode.Casual },
            new("bluff-bass", "Bluff & Bass", "Marine Drive", "Bluff", "Durban", KwaZuluNatal, -29.9300m, 31.0080m) { Description = "The ocean keeps time here. The rest is up to the sound system.", Capacity = 240, HasParking = true },
            new("sugarcane", "Sugarcane Social", "Compensation Beach Road", "Compensation", "Ballito", KwaZuluNatal, -29.5390m, 31.2140m) { Description = "Barefoot until ten, dressed up after. The north coast's worst kept secret.", Capacity = 320, HasParking = true, HasVipArea = true },
            new("midlands-mist", "Midlands Mist", "Church Street", "City Centre", "Pietermaritzburg", KwaZuluNatal, -29.6010m, 30.3790m) { Description = "Red bricks, a big fireplace and bands that drove through the fog to get here.", Capacity = 200 },
            new("umlazi-underground", "Umlazi Underground", "Mangosuthu Highway", "Umlazi V", "Umlazi", KwaZuluNatal, -29.9700m, 30.8900m) { Description = "The home of gqom, whatever the others tell you.", Capacity = 550, Closes = 5 },
            new("kelp-forest", "Kelp Forest", "Beach Road", "Sea Point", "Cape Town", WesternCape, -33.9110m, 18.3890m) { Description = "Green light, slow songs and salt on the windows.", Capacity = 210 },
            new("kaapse-klanke", "Kaapse Klanke", "Klipfontein Road", "Athlone", "Cape Town", WesternCape, -33.9620m, 18.5030m) { Description = "Banjos, basslines and aunties who will out-dance you.", Capacity = 460, HasParking = true, DressCode = RefListDressCode.Casual },
            new("last-barrel", "The Last Barrel", "Dorp Street", "Stellenbosch Central", "Stellenbosch", WesternCape, -33.9380m, 18.8570m) { Description = "A wine cellar that gave up on being quiet.", Capacity = 170, HasVipArea = true },
            new("gugs-groove", "Gugs Groove Yard", "Steve Biko Drive", "Gugulethu", "Cape Town", WesternCape, -33.9790m, 18.5690m) { Description = "Fire, smoke and house music. Bring your own appetite.", Capacity = 600, Opens = 12, HasParking = true, DressCode = RefListDressCode.Casual },
            new("whale-song", "Whale Song", "Main Road", "Westcliff", "Hermanus", WesternCape, -34.4180m, 19.2370m) { Description = "Small, wooden and right above the bay. In season the whales come for the bass.", Capacity = 120 },
            new("gramophone", "Garden Route Gramophone", "York Street", "George Central", "George", WesternCape, -33.9600m, 22.4600m) { Description = "Shellac, vinyl and a dance floor that creaks in the right places.", Capacity = 190, HasParking = true },
            new("windy-city-wax", "Windy City Wax", "Stanley Street", "Richmond Hill", "Gqeberha", EasternCape, -33.9590m, 25.6080m) { Description = "Hold on to your hat outside. Let go of everything inside.", Capacity = 230 },
            new("buffalo-beat", "Buffalo Beat House", "Oxford Street", "Southernwood", "East London", EasternCape, -33.0150m, 27.9050m) { Description = "Three rooms, three sounds, one very patient doorman.", Capacity = 390, HasParking = true },
            new("mthatha-moonbeam", "Mthatha Moonbeam", "York Road", "City Centre", "Mthatha", EasternCape, -31.5890m, 28.7840m) { Description = "The brightest sign on York Road and the loudest choir on Sundays.", Capacity = 330, HasParking = true },
            new("rose-garden", "Rose Garden Rave", "Second Avenue", "Westdene", "Bloemfontein", FreeState, -29.1080m, 26.2080m) { Description = "Roses in front, lasers at the back. Bloem does it differently.", Capacity = 360, HasVipArea = true },
            new("golden-gate-grooves", "Golden Gate Grooves", "Church Street", "Clarens Village", "Clarens", FreeState, -28.5130m, 28.4210m) { Description = "Sandstone, mountain air and a fire in the middle of the floor.", Capacity = 110, DressCode = RefListDressCode.Casual },
            new("baobab-bounce", "Baobab Bounce", "Landdros Mare Street", "Polokwane Central", "Polokwane", Limpopo, -23.9040m, 29.4540m) { Description = "Big tree, big speakers, big heart.", Capacity = 480, HasParking = true },
            new("marula-nights", "Marula Nights", "Mphephu Street", "Thohoyandou Block G", "Thohoyandou", Limpopo, -22.9500m, 30.4800m) { Description = "Drums first, decks after. The far north knows how to keep a rhythm.", Capacity = 310, HasParking = true },
            new("lowveld-lights", "Lowveld Lights", "Brown Street", "Mbombela Central", "Mbombela", Mpumalanga, -25.4740m, 30.9700m) { Description = "Fireflies outside, strobe lights inside. Guess which one the tourists photograph.", Capacity = 290, HasParking = true, HasVipArea = true },
            new("coal-candle", "Coal & Candle", "Mandela Street", "Witbank Central", "eMalahleni", Mpumalanga, -25.8730m, 29.2330m) { Description = "Shift workers, students and soul music. The kitchen opens before the bar.", Capacity = 250, HasParking = true },
            new("platinum-porch", "Platinum Porch", "Fatima Bhayat Street", "Rustenburg Central", "Rustenburg", NorthWest, -25.6670m, 27.2420m) { Description = "One long porch, forty rocking chairs and a stage that makes them all useless.", Capacity = 400, HasParking = true, HasVipArea = true },
            new("diamond-dust", "Diamond Dust Blues Bar", "Du Toitspan Road", "New Park", "Kimberley", NorthernCape, -28.7400m, 24.7700m) { Description = "It is hot, it is far and the blues are better for it.", Capacity = 140 },
        ];

        /// <param name="Until">Entry is free, or cheaper, before this hour.</param>
        private record Night(string Name, string Picture, RefListMusicGenre Genre, int Starts, int Hours, decimal Price, string Description)
        {
            public int? Until { get; init; }
            public decimal EarlyPrice { get; init; }
            public DemoSpecial? Special { get; init; }
        }

        private static readonly Night[] Nights =
        [
            new("Log Drum Lullaby", "gig-boombox", Amapiano, 20, 7, 120, "Soft start, hard finish. Nobody has slept through it yet.") { Until = 22 },
            new("Two Steps Left", "gig-disco-b", House, 21, 7, 150, "Deep house for people who count in their heads.") { Special = new("First hour cocktails", 40, 21, 22) },
            new("Umlilo Nights", "gig-bolt-b", Gqom, 21, 8, 100, "Dark, fast and over before you are ready.") { Until = 22, EarlyPrice = 50 },
            new("Bars Over Coffee", "gig-mic-b", HipHop, 18, 5, 60, "Open mic, closed judging. Sign up at the door."),
            new("Velour", "gig-heart", RnB, 20, 6, 130, "Slow songs and low lamps. Bring somebody, or leave with a playlist.") { Special = new("Two for one bubbly", 50, 20, 21) },
            new("Lagos to Limpopo", "gig-drum", Afrobeats, 19, 8, 140, "Six countries in one night, no visa needed.") { Until = 21 },
            new("Tape Deck Tuesdays, Any Day", "gig-cassette-b", Kwaito, 19, 6, 70, "Side A until ten. Side B until late.") { Until = 20 },
            new("Smoke Rings", "gig-trumpet", Jazz, 19, 4, 180, "A quintet with something to say and all night to say it."),
            new("Hands Up Sunday Style", "gig-choir-b", Gospel, 14, 4, 50, "Big voices, bigger hats. Children welcome."),
            new("Amps on the Porch", "gig-guitar-b", Rock, 18, 6, 90, "Four bands, one power cable, plenty of hope.") { Special = new("Burger and a beer", 35, 18, 20, false) },
            new("Guilty Pleasures Club", "gig-disco", Pop, 20, 6, 80, "You know the words. We all know you know the words.") { Until = 21 },
            new("Night Current", "gig-waves", Electronic, 22, 7, 170, "Four hours of build-up and a very good drop."),
            new("Island Time", "gig-palms", Reggae, 15, 8, 60, "It starts when it starts.") { Special = new("Jerk chicken plate", 25, 15, 18, false) },
            new("Everything Everywhere", "gig-decks", Mixed, 20, 8, 110, "Three DJs, no plan, no complaints so far.") { Until = 21, EarlyPrice = 40 },
            new("Yano on the Lawn", "gig-shades", Amapiano, 14, 9, 100, "Blankets until sunset, dancing from then on.") { Until = 16 },
            new("Low Ceiling", "gig-vinyl-b", House, 22, 7, 120, "Vinyl only, in the small room, on purpose."),
            new("Sgubhu Season", "gig-speakers-b", Gqom, 20, 8, 90, "Bring water. Bring a towel. Bring a friend who drives.") { Until = 22 },
            new("The Cypher", "gig-boombox-b", HipHop, 19, 6, 80, "A circle, a beat and somebody braver than you."),
            new("Candle Wax", "gig-heart-b", RnB, 20, 5, 150, "Neo-soul by candlelight. The band takes requests written on paper."),
            new("Highlife Highway", "gig-drum-b", Afrobeats, 18, 7, 90, "Guitars that smile. Percussion that does not stop.") { Until = 19 },
            new("Spinning Rims", "gig-taxi-b", Kwaito, 20, 7, 80, "The songs that came out of every passing taxi.") { Special = new("Quarts for less", 15, 20, 22, false) },
            new("After the Last Train", "gig-piano-b", Jazz, 20, 4, 140, "Piano and voice for people who missed their ride and do not mind."),
            new("Thunder in the Choir Loft", "gig-choir", Gospel, 11, 4, 40, "Mass choir, live band, and a lunch that takes all afternoon."),
            new("Three Chords and a Braai", "gig-guitar", Rock, 16, 7, 70, "Loud music, slow meat."),
            new("Sequins on a School Night", "gig-mask", Pop, 20, 6, 100, "Dress as if somebody dared you.") { Special = new("Glitter bar", 100, 20, 21) },
            new("Static Garden", "gig-moon-b", Electronic, 21, 8, 160, "Ambient on the grass, techno under the roof.") { Until = 22, EarlyPrice = 90 },
            new("Roots & Culture Yard", "gig-drum", Reggae, 14, 9, 50, "Sound system built by hand, played with love."),
            new("Office Party for Strangers", "gig-cocktail", Mixed, 17, 6, 0, "Come straight from work. Nobody will ask what you do."),
            new("Sunset Piano", "gig-rooftop", Amapiano, 16, 7, 130, "Private school piano with the sun in your eyes.") { Until = 18, Special = new("Sundowner special", 50, 16, 18) },
            new("Warehouse Romance", "gig-decks-b", House, 22, 8, 180, "Fog, one red light and the best sound in town."),
            new("Heat Wave", "gig-palms-b", Gqom, 18, 8, 110, "The hottest night of the month, whatever the weather does.") { Until = 20 },
            new("Pen Game", "gig-mic", HipHop, 19, 4, 50, "Lyrics first. The beat waits its turn."),
            new("Soft Launch", "gig-cocktail-b", RnB, 18, 6, 0, "Free entry, new singers, honest applause."),
            new("Jollof Wars", "gig-shades-b", Afrobeats, 13, 9, 80, "Two pots, one winner, dancing either way.") { Special = new("Tasting plate", 30, 13, 16, false) },
            new("Bus Stop Classics", "gig-cassette", Kwaito, 18, 6, 60, "If you remember it, you are the right age. If not, welcome."),
            new("Blue Hour", "gig-trumpet-b", Jazz, 17, 4, 120, "One set before dinner, one set after."),
            new("Fireside Unplugged", "gig-speakers", Rock, 19, 4, 60, "No amps tonight. Bring a jersey."),
            new("Kitchen Disco", "gig-mask-b", Pop, 19, 6, 70, "Socks are fine. Sliding is encouraged.") { Until = 20 },
            new("Circuit Bloom", "gig-waves-b", Electronic, 21, 7, 150, "Modular synths, live visuals, comfortable shoes."),
            new("Fireworks & Friends", "gig-fireworks-b", Mixed, 19, 8, 200, "A big sky, a long table and a countdown for no reason at all.") { Special = new("Bubbly at the bar", 50, 23, 24) },
            new("City Lights, Slow Beats", "gig-skyline-b", House, 17, 7, 140, "Rooftop tempo. Nobody runs, everybody arrives.") { Until = 18 },
            new("Moonwalkers", "gig-moon", Electronic, 21, 7, 130, "Headphones on, volume up, neighbours asleep."),
            new("Golden Hour Social", "gig-rooftop-b", Amapiano, 15, 8, 90, "Good light for photos, better music for forgetting them.") { Until = 17 },
        ];

        private static readonly string[] Artists =
        [
            "Auntie Bassline", "Sub Zero Sipho", "Pap & Vinyl", "Neon Nomvula", "Gogo Groove", "DJ Load Shed", "Lerato Low Key",
            "The Potholes", "Table Bay Static", "Uncle Metronome", "Karoo Kosmos", "Miss Mixtape Mabena", "The Slow Puncture",
            "Doctor Tambourine", "Velvet Verandah", "Ntate Synth", "Peanut Butter Thami", "The Braai Tongs", "Cousin Crescendo",
            "Zinzi Zigzag", "Brother Backbeat", "The Umbrella Sellers", "Hadeda Orchestra", "Princess Percussion", "Robot at Red",
            "Tannie Techno", "The Last Naartjie", "Boeta Bongo", "Midnight Mielie", "Sister Sidechain", "The Gumtree Five",
        ];

        private static readonly string[] Covers = ["roof-27", "jacaranda", "harbour-hum", "salt-room", "kwa-moonlight", "low-tide", "velvet-taxi", "ember-yard"];

        public static IEnumerable<DemoClub> All() => Clubs.Select((club, i) => club with
        {
            Cover = $"club-{Covers[i % Covers.Length]}-{(i / Covers.Length % 2 == 0 ? "b" : "c")}",
            Gigs = Enumerable.Range(0, GigsPerClub).Select(gig => Plan(club, i * GigsPerClub + gig)).ToList()
        });

        /// <summary>Steps that share no divisor with the length go through a whole list before anything comes back.</summary>
        private static DemoGig Plan(DemoClub club, int number)
        {
            var night = Nights[number * 5 % Nights.Length];
            string Artist(int step) => Artists[(number * 7 + step * 3) % Artists.Length];

            var tickets = club.Capacity / 2;
            var general = new DemoPrice("General", night.Price, tickets, From: night.Until);
            DemoPrice[] prices = night.Until is { } until
                ? [new("Early", night.EarlyPrice, tickets / 3, Until: until), general]
                : [general];
            if (club.HasVipArea)
                prices = [.. prices, new DemoPrice("VIP table for six", night.Price * 12 + 900, 4, Includes: "A bottle of your choice and your own host")];

            if (number % 13 == 4) // Sold out
                prices = [.. prices.Select(price => price with { Left = 0 })];

            return new DemoGig(night.Picture, night.Name, number * 11 % DaysAhead, night.Starts, night.Hours, night.Genre)
            {
                Description = night.Description,
                Age = night.Genre == Gospel ? RefListAgeRestriction.AllAges : number % 9 == 0 ? RefListAgeRestriction.Over21 : RefListAgeRestriction.Over18,
                MenPercent = 40 + number % 5 * 5,
                LastEntry = night.Starts >= 20 ? 25 : null,
                Artists = [(Artist(0), night.Starts + night.Hours - 2), (Artist(1), night.Starts + 1)],
                Prices = prices,
                Specials = night.Special == null ? [] : [night.Special]
            };
        }
    }
}
