using Shesha.Domain.Attributes;
using System.ComponentModel;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("MusicGenre")]
    public enum RefListMusicGenre : long
    {
        [Description("Amapiano")]
        Amapiano = 1,

        [Description("House")]
        House = 2,

        [Description("Gqom")]
        Gqom = 3,

        [Description("Hip hop")]
        HipHop = 4,

        [Description("R&B")]
        RnB = 5,

        [Description("Afrobeats")]
        Afrobeats = 6,

        [Description("Kwaito")]
        Kwaito = 7,

        [Description("Jazz")]
        Jazz = 8,

        [Description("Gospel")]
        Gospel = 9,

        [Description("Rock")]
        Rock = 10,

        [Description("Pop")]
        Pop = 11,

        [Description("Electronic")]
        Electronic = 12,

        [Description("Reggae")]
        Reggae = 13,

        [Description("Mixed")]
        Mixed = 14,

        [Description("Other")]
        Other = 15
    }
}
