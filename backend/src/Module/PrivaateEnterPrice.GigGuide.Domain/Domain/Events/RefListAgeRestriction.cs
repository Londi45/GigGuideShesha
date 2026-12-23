using Shesha.Domain.Attributes;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("AgeRestriction")]
    public enum RefListAgeRestriction : long
    {
        [Display(Name = "All ages")]
        AllAges = 1,

        [Display(Name = "16 and over")]
        Over16 = 2,

        [Display(Name = "18 and over")]
        Over18 = 3,

        [Display(Name = "21 and over")]
        Over21 = 4
    }
}
