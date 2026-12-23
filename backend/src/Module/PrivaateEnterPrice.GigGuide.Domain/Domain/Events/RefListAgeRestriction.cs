using Shesha.Domain.Attributes;
using System.ComponentModel;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("AgeRestriction")]
    public enum RefListAgeRestriction : long
    {
        [Description("All ages")]
        AllAges = 1,

        [Description("16 and over")]
        Over16 = 2,

        [Description("18 and over")]
        Over18 = 3,

        [Description("21 and over")]
        Over21 = 4
    }
}
