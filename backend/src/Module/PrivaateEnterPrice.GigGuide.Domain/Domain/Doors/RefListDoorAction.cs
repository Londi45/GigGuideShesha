using Shesha.Domain.Attributes;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [ReferenceList("DoorAction")]
    public enum RefListDoorAction : long
    {
        [Display(Name = "Check-in")]
        CheckIn = 1,

        [Display(Name = "Check-out")]
        CheckOut = 2
    }
}
