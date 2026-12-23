using Shesha.Domain.Attributes;
using System.ComponentModel;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("DiscountValueType")]
    public enum RefListDiscountValueType : long
    {
        [Description("Percentage")]
        Percentage = 1,

        [Description("Amount in rand")]
        Amount = 2
    }
}
