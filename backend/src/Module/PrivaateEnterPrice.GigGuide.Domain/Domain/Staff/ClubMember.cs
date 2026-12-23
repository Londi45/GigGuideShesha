using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// A person who works for a club, as its owner or as staff. Admins are not club members:
    /// they get a Shesha role instead.
    /// </summary>
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.AlwaysGenerateApplicationService)]
    public class ClubMember : FullAuditedEntity<Guid>
    {
        [Required]
        public virtual Person Person { get; set; }

        [Required]
        public virtual Club Club { get; set; }

        [Required, ReferenceList("ClubRole")]
        public virtual RefListClubRole? Role { get; set; }
    }
}
