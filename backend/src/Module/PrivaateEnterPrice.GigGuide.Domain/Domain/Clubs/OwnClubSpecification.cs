using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [GlobalSpecification]
    public class OwnClubSpecification : OwnClubSpecificationBase<Club>
    {
        public OwnClubSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<Club, bool>> IsInClub(Guid clubId) => x => x.Id == clubId;
    }
}
