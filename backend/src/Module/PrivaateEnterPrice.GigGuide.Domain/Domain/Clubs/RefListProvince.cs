using Shesha.Domain.Attributes;
using System.ComponentModel;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("Province")]
    public enum RefListProvince : long
    {
        [Description("Eastern Cape")]
        EasternCape = 1,

        [Description("Free State")]
        FreeState = 2,

        [Description("Gauteng")]
        Gauteng = 3,

        [Description("KwaZulu-Natal")]
        KwaZuluNatal = 4,

        [Description("Limpopo")]
        Limpopo = 5,

        [Description("Mpumalanga")]
        Mpumalanga = 6,

        [Description("Northern Cape")]
        NorthernCape = 7,

        [Description("North West")]
        NorthWest = 8,

        [Description("Western Cape")]
        WesternCape = 9
    }
}
