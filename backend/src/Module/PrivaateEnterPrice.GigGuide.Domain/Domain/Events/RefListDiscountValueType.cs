using Shesha.Domain.Attributes;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("DiscountValueType")]
    public enum RefListDiscountValueType : long
    {
        [Display(Name = "Percentage")]
        Percentage = 1,

        [Display(Name = "Amount in rand")]
        Amount = 2
    }
}
