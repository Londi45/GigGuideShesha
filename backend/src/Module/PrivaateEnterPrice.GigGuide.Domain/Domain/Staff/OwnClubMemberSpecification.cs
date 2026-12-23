using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [GlobalSpecification]
    public class OwnClubMemberSpecification : OwnClubSpecificationBase<ClubMember>
    {
        public OwnClubMemberSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<ClubMember, bool>> IsInClub(Guid clubId) => x => x.Club.Id == clubId;
    }
}
