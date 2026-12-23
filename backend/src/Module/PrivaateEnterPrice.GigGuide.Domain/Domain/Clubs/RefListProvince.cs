using Shesha.Domain.Attributes;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("Province")]
    public enum RefListProvince : long
    {
        [Display(Name = "Eastern Cape")]
        EasternCape = 1,

        [Display(Name = "Free State")]
        FreeState = 2,

        [Display(Name = "Gauteng")]
        Gauteng = 3,

        [Display(Name = "KwaZulu-Natal")]
        KwaZuluNatal = 4,

        [Display(Name = "Limpopo")]
        Limpopo = 5,

        [Display(Name = "Mpumalanga")]
        Mpumalanga = 6,

        [Display(Name = "Northern Cape")]
        NorthernCape = 7,

        [Display(Name = "North West")]
        NorthWest = 8,

        [Display(Name = "Western Cape")]
        WesternCape = 9
    }
}
