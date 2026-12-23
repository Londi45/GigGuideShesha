using Shesha.Domain.Attributes;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("MusicGenre")]
    public enum RefListMusicGenre : long
    {
        [Display(Name = "Amapiano")]
        Amapiano = 1,

        [Display(Name = "House")]
        House = 2,

        [Display(Name = "Gqom")]
        Gqom = 3,

        [Display(Name = "Hip hop")]
        HipHop = 4,

        [Display(Name = "R&B")]
        RnB = 5,

        [Display(Name = "Afrobeats")]
        Afrobeats = 6,

        [Display(Name = "Kwaito")]
        Kwaito = 7,

        [Display(Name = "Jazz")]
        Jazz = 8,

        [Display(Name = "Gospel")]
        Gospel = 9,

        [Display(Name = "Rock")]
        Rock = 10,

        [Display(Name = "Pop")]
        Pop = 11,

        [Display(Name = "Electronic")]
        Electronic = 12,

        [Display(Name = "Reggae")]
        Reggae = 13,

        [Display(Name = "Mixed")]
        Mixed = 14,

        [Display(Name = "Other")]
        Other = 15
    }
}
