using Abp.Domain.Entities.Auditing;
using Shesha.Domain.Attributes;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.AlwaysGenerateApplicationService)]
    public class EntryType : FullAuditedEntity<Guid>
    {
        [Required, StringLength(255)]
        public virtual string Name { get; set; }

        // Numbers are nullable + [Required]: Shesha throws a 500 when a blank is sent to a plain int/decimal,
        // but gives a proper "required" message this way. The database columns stay NOT NULL.
        [Required, Range(0d, 99999999.99d)]
        public virtual decimal? Price { get; set; }

        [StringLength(2000)]
        public virtual string Description { get; set; }

        [Required, Range(0, int.MaxValue)]
        public virtual int? AvailableQuantity { get; set; }

        // For entry that depends on when you arrive, like free before 20:00. Empty means from the start, or until the end.
        public virtual TimeSpan? FromTime { get; set; }
        public virtual TimeSpan? UntilTime { get; set; }

        // ---- Relationships ----
        [Required]
        public virtual Event Event { get; set; }
    }
}
