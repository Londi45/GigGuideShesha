using Shesha.Domain.Attributes;
using System.ComponentModel;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("DressCode")]
    public enum RefListDressCode : long
    {
        [Description("Casual")]
        Casual = 1,

        [Description("Smart casual")]
        SmartCasual = 2,

        [Description("Formal")]
        Formal = 3,

        [Description("Themed")]
        Themed = 4,

        [Description("All white")]
        AllWhite = 5
    }
}
