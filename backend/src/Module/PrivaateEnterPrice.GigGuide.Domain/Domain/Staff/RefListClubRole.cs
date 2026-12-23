using Shesha.Domain.Attributes;
using System.ComponentModel;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("ClubRole")]
    public enum RefListClubRole : long
    {
        [Description("Owner")]
        Owner = 1,

        [Description("Staff")]
        Staff = 2
    }
}
