using Abp.Runtime.Session;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>Customers see only the events they are going to themselves.</summary>
    [GlobalSpecification]
    public class OwnPlannedGigSpecification : ShaSpecification<PlannedGig>
    {
        private readonly IAbpSession _abpSession;
        private readonly IGigGuideAccess _access;

        public OwnPlannedGigSpecification(IAbpSession abpSession, IGigGuideAccess access)
        {
            _abpSession = abpSession;
            _access = access;
        }

        public override Expression<Func<PlannedGig, bool>> BuildExpression()
        {
            if (_access.HasFullAccess)
                return x => true;

            var userId = _abpSession.UserId ?? 0;
            return x => x.Person.User.Id == userId;
        }
    }
}
