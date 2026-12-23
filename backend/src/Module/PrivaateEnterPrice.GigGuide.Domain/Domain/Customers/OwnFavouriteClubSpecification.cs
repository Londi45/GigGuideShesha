using Abp.Runtime.Session;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>Customers see only the clubs they follow themselves.</summary>
    [GlobalSpecification]
    public class OwnFavouriteClubSpecification : ShaSpecification<FavouriteClub>
    {
        private readonly IAbpSession _abpSession;
        private readonly IGigGuideAccess _access;

        public OwnFavouriteClubSpecification(IAbpSession abpSession, IGigGuideAccess access)
        {
            _abpSession = abpSession;
            _access = access;
        }

        public override Expression<Func<FavouriteClub, bool>> BuildExpression()
        {
            if (_access.HasFullAccess)
                return x => true;

            var userId = _abpSession.UserId ?? 0;
            return x => x.Person.User.Id == userId;
        }
    }
}
