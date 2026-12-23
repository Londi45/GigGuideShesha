using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>A club that a customer follows. Private to the customer, so there are no generated endpoints.</summary>
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.DisableGenerateApplicationService)]
    public class FavouriteClub : CreationAuditedEntity<Guid>
    {
        [Required]
        public virtual Person Person { get; set; }

        [Required]
        public virtual Club Club { get; set; }
    }
}
