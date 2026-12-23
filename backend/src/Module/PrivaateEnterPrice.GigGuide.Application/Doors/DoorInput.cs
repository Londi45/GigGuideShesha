using Shesha.Domain.Enums;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Application.Doors
{
    public class DoorInput
    {
        [Required]
        public Guid? EventId { get; set; }

        [Required]
        public RefListGender? Gender { get; set; }
    }
}
