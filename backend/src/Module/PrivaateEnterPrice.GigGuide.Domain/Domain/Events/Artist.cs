using Abp.Domain.Entities.Auditing;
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

        // ---- Relationships ----
        [Required]
        public virtual Event Event { get; set; }
    }
}
