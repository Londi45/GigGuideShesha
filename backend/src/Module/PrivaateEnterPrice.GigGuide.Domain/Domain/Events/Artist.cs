using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>Somebody who performs at an event.</summary>
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.AlwaysGenerateApplicationService)]
    public class Artist : FullAuditedEntity<Guid>
    {
        [Required, StringLength(200)]
        public virtual string Name { get; set; }

        /// <summary>When the set starts. After midnight belongs to the same night, see EventHours.</summary>
        public virtual TimeSpan? SetTime { get; set; }

        public virtual bool IsHeadliner { get; set; }

        // Their website or a social media page
        [StringLength(500)]
        public virtual string Link { get; set; }

        // ---- Photo, for the poster and the event's page ----
        [StoredFile(Accept = ".jpg,.jpeg,.png,.webp")]
        public virtual StoredFile Photo { get; set; }

        /// <summary>
        /// The point of the photo that comes in the middle of its place on the poster:
        /// 0 is the left or the top, 1 is the right or the bottom.
        /// </summary>
        public virtual decimal? PhotoX { get; set; }
        public virtual decimal? PhotoY { get; set; }

        /// <summary>At 1 the photo just fills its place on the poster. Below 1 it is smaller, above 1 it is larger.</summary>
        public virtual decimal? PhotoZoom { get; set; }

        // ---- Relationships ----
        [Required]
        public virtual Event Event { get; set; }
    }
}
