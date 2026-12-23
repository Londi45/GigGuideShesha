using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
using Shesha.Domain.Enums;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// One check-in or check-out at the door. Written only by DoorAppService and never edited:
    /// it is the history behind the live counts on <see cref="Event"/>.
    /// </summary>
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.AlwaysGenerateApplicationService)]
    public class DoorEntry : FullAuditedEntity<Guid>
    {
        [Required]
        public virtual Event Event { get; set; }

        [Required, ReferenceList("DoorAction")]
        public virtual RefListDoorAction? Action { get; set; }

        [Required]
        public virtual RefListGender? Gender { get; set; }

        [Required]
        public virtual DateTime? EntryTime { get; set; }

        /// <summary>Who was working the door.</summary>
        public virtual Person RecordedBy { get; set; }
    }
}
