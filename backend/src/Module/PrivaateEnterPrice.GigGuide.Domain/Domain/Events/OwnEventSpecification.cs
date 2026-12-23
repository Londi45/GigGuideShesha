using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [GlobalSpecification]
    public class OwnEventSpecification : OwnClubSpecificationBase<Event>
    {
        public OwnEventSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<Event, bool>> IsInClub(Guid clubId) => x => x.Club.Id == clubId;
    }
}
