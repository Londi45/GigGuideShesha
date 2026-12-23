using Abp.Domain.Entities.Auditing;
using Shesha.Domain;
using Shesha.Domain.Attributes;
using System;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// A staff member assigned to work at an event.
    /// </summary>
    [Entity(GenerateApplicationService = GenerateApplicationServiceState.AlwaysGenerateApplicationService)]
    public class StaffAssignment : FullAuditedEntity<Guid>
    {
        [Required]
        public virtual Event Event { get; set; }

        [Required]
        public virtual Person Person { get; set; }
    }
}
