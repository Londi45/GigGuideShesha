using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.AlwaysGenerateApplicationService)]
    public class Event : FullAuditedEntity<Guid>
    {
        // ---- Basic info ----
        [Required, StringLength(255)]
        public virtual string Name { get; set; }

        [StringLength(2000)]
        public virtual string Description { get; set; }

        [Required]
        public virtual DateTime? StartDateTime { get; set; }

        [Required]
        public virtual DateTime? EndDateTime { get; set; }

        /// <summary>Nobody gets in after this time. Empty when people can come in until the end.</summary>
        public virtual TimeSpan? LastEntryTime { get; set; }

        [ReferenceList("MusicGenre")]
        public virtual RefListMusicGenre? Genre { get; set; }

        [ReferenceList("DressCode")]
        public virtual RefListDressCode? DressCode { get; set; }

        [ReferenceList("AgeRestriction")]
        public virtual RefListAgeRestriction? AgeRestriction { get; set; }

        // An uploaded picture. ImageUrl is used only when nothing is uploaded.
        [StoredFile(Accept = ".jpg,.jpeg,.png,.webp")]
        public virtual StoredFile Image { get; set; }

        [StringLength(500)]
        public virtual string ImageUrl { get; set; }

        // ---- Status ----
        [ReferenceList("EventStatus")]
        public virtual RefListEventStatus? Status { get; set; } = RefListEventStatus.Draft;

        // ---- Capacity and gender ratio (percentages) ----
        // Numbers are nullable + [Required]: Shesha throws a 500 when a blank is sent to a plain int/decimal,
        // but gives a proper "required" message this way. The database columns stay NOT NULL.
        [Required, Range(1, int.MaxValue)]
        public virtual int? Capacity { get; set; }

        [Required, Range(0, 100)]
        public virtual int? MaleRatio { get; set; } = 50;

        [Required, Range(0, 100)]
        public virtual int? FemaleRatio { get; set; } = 50;

        // ---- Live attendance ----
        // Read-only: saving an event never writes these, so an edit cannot undo check-ins that happen at the same time.
        // DoorAppService changes them directly in the database.
        [ReadonlyProperty]
        public virtual int LiveMaleCount { get; set; }

        [ReadonlyProperty]
        public virtual int LiveFemaleCount { get; set; }

        // ---- Relationships ----
        [Required]
        public virtual Club Club { get; set; }
    }
}
