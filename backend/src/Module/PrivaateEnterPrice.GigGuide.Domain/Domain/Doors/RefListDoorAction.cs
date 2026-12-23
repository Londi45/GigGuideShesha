using Shesha.Domain.Attributes;
using System.ComponentModel;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("DoorAction")]
    public enum RefListDoorAction : long
    {
        [Description("Check-in")]
        CheckIn = 1,

        [Description("Check-out")]
        CheckOut = 2
    }
}
