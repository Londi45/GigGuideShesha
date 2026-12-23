using Shesha.Domain.Attributes;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("DressCode")]
    public enum RefListDressCode : long
    {
        [Display(Name = "Casual")]
        Casual = 1,

        [Display(Name = "Smart casual")]
        SmartCasual = 2,

        [Display(Name = "Formal")]
        Formal = 3,

        [Display(Name = "Themed")]
        Themed = 4,

        [Display(Name = "All white")]
        AllWhite = 5
    }
}
