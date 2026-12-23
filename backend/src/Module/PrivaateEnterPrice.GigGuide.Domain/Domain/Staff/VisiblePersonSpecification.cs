using Abp.Runtime.Session;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha.Domain;
using Shesha.NHibernate;
using Shesha.Specifications;
using System;
using System.Linq;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// People are personal information: users see themselves, the members of their own club and people they added.
    /// </summary>
    [GlobalSpecification]
    public class VisiblePersonSpecification : ShaSpecification<Person>
    {
        private readonly IAbpSession _abpSession;
        private readonly IGigGuideAccess _access;
        private readonly ISessionProvider _sessionProvider;

        public VisiblePersonSpecification(IAbpSession abpSession, IGigGuideAccess access, ISessionProvider sessionProvider)
        {
            _abpSession = abpSession;
            _access = access;
            _sessionProvider = sessionProvider;
        }

        public override Expression<Func<Person, bool>> BuildExpression()
        {
            // No user means the app itself, for example Shesha looking up the person who is signing in.
            if (_abpSession.UserId is not { } userId || _access.HasFullAccess)
                return p => true;

            var clubId = _access.ClubId ?? Guid.Empty;
            var clubPeople = _sessionProvider.QueryStored(session => session.Query<ClubMember>()
                .Where(m => m.Club.Id == clubId && !m.IsDeleted)
                .Select(m => m.Person.Id)
                .ToList());

            return p => p.User.Id == userId || (p.CreatorUserId == userId && p.User == null) || clubPeople.Contains(p.Id);
        }
    }
}
