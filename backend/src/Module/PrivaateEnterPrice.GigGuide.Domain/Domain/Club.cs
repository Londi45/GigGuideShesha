using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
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

        [StringLength(500)]
        public virtual string LogoUrl { get; set; }

        [StringLength(500)]
        public virtual string CoverImageUrl { get; set; }

        // ---- Venue details ----
        [StringLength(50)]
        public virtual string OpeningHours { get; set; }

        [StringLength(50)]
        public virtual string ClosingHours { get; set; }

        [StringLength(200)]
        public virtual string DressCode { get; set; }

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
        public virtual Address Address { get; set; }   // Shesha built-in → Core_Addresses
        public virtual Person Owner { get; set; }      // Shesha built-in → Core_Persons




    }
}
