using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [GlobalSpecification]
    public class OwnStaffAssignmentSpecification : OwnClubSpecificationBase<StaffAssignment>
    {
        public OwnStaffAssignmentSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<StaffAssignment, bool>> IsInClub(Guid clubId) => x => x.Event.Club.Id == clubId;
    }
}
