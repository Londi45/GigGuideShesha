using Abp;
using Abp.Dependency;
using Abp.Domain.Uow;
using Abp.Runtime.Session;
using NHibernate;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha.Domain;
using Shesha.NHibernate;
using System;
using System.Linq;
using System.Threading;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization
{
    public class GigGuideAccess : IGigGuideAccess, ITransientDependency
    {
        private const string AdminRole = "System Administrator";
        private static readonly AsyncLocal<bool> RunningAsSystem = new();

        private readonly IAbpSession _abpSession;
        private readonly ISessionProvider _sessionProvider;
        private readonly IUnitOfWorkManager _unitOfWorkManager;

        public GigGuideAccess(IAbpSession abpSession, ISessionProvider sessionProvider, IUnitOfWorkManager unitOfWorkManager)
        {
            _abpSession = abpSession;
            _sessionProvider = sessionProvider;
            _unitOfWorkManager = unitOfWorkManager;
        }

        public bool IsRunningAsSystem => RunningAsSystem.Value;

        public bool HasFullAccess => IsRunningAsSystem || GetCurrentUser().IsAdmin;

        public Guid? ClubId => GetCurrentUser().ClubId;

        public bool IsOwner => GetCurrentUser().Role == RefListClubRole.Owner;

        public IDisposable RunAsSystem()
        {
            var previous = RunningAsSystem.Value;
            RunningAsSystem.Value = true;
            return new DisposeAction(() => RunningAsSystem.Value = previous);
        }

        private sealed record UserAccess(bool IsAdmin, Guid? ClubId, RefListClubRole? Role)
        {
            public static readonly UserAccess None = new(false, null, null);
        }

        /// <summary>Looked up once per request.</summary>
        private UserAccess GetCurrentUser()
        {
            if (_abpSession.UserId is not { } userId)
                return UserAccess.None;

            var items = _unitOfWorkManager.Current?.Items;
            var key = $"GigGuideAccess:{userId}";
            if (items != null && items.TryGetValue(key, out var known))
                return (UserAccess)known;

            var access = _sessionProvider.QueryStored(session => Load(session, userId));
            if (items != null)
                items[key] = access;
            return access;
        }

        private static UserAccess Load(ISession session, long userId)
        {
            var person = session.Query<Person>()
                .Where(p => p.User.Id == userId && !p.IsDeleted)
                .Select(p => new { p.Id, p.User.UserName })
                .FirstOrDefault();
            if (person == null)
                return UserAccess.None;

            // The built-in admin account, as in GigGuidePermissionChecker
            var isAdmin = string.Equals(person.UserName, "admin", StringComparison.OrdinalIgnoreCase)
                || session.Query<ShaRoleAppointedPerson>().Any(a =>
                    a.Person.Id == person.Id && a.Role.Name == AdminRole && !a.IsDeleted && !a.Role.IsDeleted);

            var membership = session.Query<ClubMember>()
                .Where(m => m.Person.Id == person.Id && !m.IsDeleted && !m.Club.IsDeleted && m.Club.IsActive)
                .Select(m => new { ClubId = m.Club.Id, m.Role })
                .FirstOrDefault();

            return new UserAccess(isAdmin, membership?.ClubId, membership?.Role);
        }
    }
}
