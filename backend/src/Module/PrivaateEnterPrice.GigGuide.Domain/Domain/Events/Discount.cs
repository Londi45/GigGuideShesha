using Abp.Domain.Entities.Auditing;
using Shesha.Domain.Attributes;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.AlwaysGenerateApplicationService)]
    public class Discount : FullAuditedEntity<Guid>
    {
        // Free text, as in the Java app (e.g. EARLY_BIRD)
        [Required, StringLength(100)]
        public virtual string DiscountType { get; set; }

        // Numbers are nullable + [Required]: Shesha throws a 500 when a blank is sent to a plain int/decimal,
        // but gives a proper "required" message this way. The database columns stay NOT NULL.
        [Required, Range(0d, 99999999.99d)]
        public virtual decimal? DiscountValue { get; set; }

        // Says whether DiscountValue is a percentage or an amount in rand
        [ReferenceList("DiscountValueType")]
        public virtual RefListDiscountValueType? ValueType { get; set; }

        [StringLength(2000)]
        public virtual string Description { get; set; }

        public virtual DateTime? ValidFrom { get; set; }
        public virtual DateTime? ValidUntil { get; set; }

        // ---- Relationships ----
        [Required]
        public virtual Event Event { get; set; }
    }
}
