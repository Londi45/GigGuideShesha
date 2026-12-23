using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
using Shesha.DynamicEntities;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.AlwaysGenerateApplicationService)]
    public class Club : FullAuditedEntity<Guid>
    {
        [Required, StringLength(200)]

        public virtual string Name { get; set; }

        [StringLength(2000)]
        public virtual string Description { get; set; }

        [StringLength(200)]
        public virtual string Email { get; set; }

        [StringLength(50)]
        public virtual string Phone { get; set; }

        [StringLength(500)]
        public virtual string Website { get; set; }

        // An uploaded picture. The links below are used only when nothing is uploaded (e.g. imported venues).
        [StoredFile(Accept = ".jpg,.jpeg,.png,.webp")]
        public virtual StoredFile Logo { get; set; }

        [StoredFile(Accept = ".jpg,.jpeg,.png,.webp")]
        public virtual StoredFile CoverImage { get; set; }

        [StringLength(500)]
        public virtual string LogoUrl { get; set; }

        [StringLength(500)]
        public virtual string CoverImageUrl { get; set; }

        // ---- Venue details ----
        // A closing time earlier than the opening time means the club closes the next morning.
        public virtual TimeSpan? OpeningTime { get; set; }
        public virtual TimeSpan? ClosingTime { get; set; }

        [ReferenceList("DressCode")]
        public virtual RefListDressCode? DressCode { get; set; }

        public virtual bool HasParking { get; set; }
        public virtual bool HasVipArea { get; set; }
        public virtual int? Capacity { get; set; }
        public virtual bool IsActive { get; set; } = true;

        // ---- Socials (was the separate Socials table) ----
        [StringLength(500)]
        public virtual string FacebookLink { get; set; }

        [StringLength(500)]
        public virtual string InstagramLink { get; set; }

        [StringLength(500)]
        public virtual string TwitterLink { get; set; }

        [StringLength(500)]
        public virtual string TiktokLink { get; set; }

        // ---- Relationships ----
        // Shesha built-in → Core_Addresses. Also holds the map position (Latitude, Longitude) for "clubs near me".
        [CascadeUpdateRules(true, true)]
        public virtual Address Address { get; set; }

        // Shesha's Address has no province
        [ReferenceList("Province")]
        public virtual RefListProvince? Province { get; set; }

        public virtual Person Owner { get; set; }      // Shesha built-in → Core_Persons




    }
}
