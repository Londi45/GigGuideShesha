using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    [GlobalSpecification]
    public class OwnArtistSpecification : OwnClubSpecificationBase<Artist>
    {
        public OwnArtistSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<Artist, bool>> IsInClub(Guid clubId) => x => x.Event.Club.Id == clubId;
    }
}
