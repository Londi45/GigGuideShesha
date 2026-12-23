using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// An event that a customer says they are going to. Clubs see how many people do, never who: the names are private
    /// to the customer, so there are no generated endpoints.
    /// </summary>
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.DisableGenerateApplicationService)]
    public class PlannedGig : CreationAuditedEntity<Guid>
    {
        [Required]
        public virtual Person Person { get; set; }

        [Required]
        public virtual Event Event { get; set; }
    }
}
