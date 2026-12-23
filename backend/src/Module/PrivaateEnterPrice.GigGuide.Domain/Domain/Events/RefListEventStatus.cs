using Shesha.Domain.Attributes;
using System.ComponentModel;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("EventStatus")]
    public enum RefListEventStatus : long
    {
        [Description("Draft")]
        Draft = 1,

        [Description("Published")]
        Published = 2,

        [Description("Cancelled")]
        Cancelled = 3,

        [Description("Completed")]
        Completed = 4
    }
}
