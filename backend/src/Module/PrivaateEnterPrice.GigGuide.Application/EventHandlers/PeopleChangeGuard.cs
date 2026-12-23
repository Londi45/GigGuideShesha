using Abp.Authorization;
using Abp.Dependency;
using Abp.Events.Bus.Entities;
using Abp.Events.Bus.Handlers;
using Abp.Runtime.Session;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha.Domain;
using Shesha.NHibernate;
using System;
using System.Linq;

namespace PrivaateEnterPrice.GigGuide.Application.EventHandlers
{
    /// <summary>
    /// Shesha lets any signed-in user change people and roles. Our access rules depend on both, so without this guard
    /// anybody could make themselves an administrator or take over the login of a club's owner.
    /// </summary>
    public class PeopleChangeGuard : ITransientDependency,
        IEventHandler<EntityChangingEventData<Person>>,
        IEventHandler<EntityChangingEventData<ShaRoleAppointment>>,
        IEventHandler<EntityChangingEventData<ShaRolePermission>>
    {
        private readonly IAbpSession _abpSession;
        private readonly IGigGuideAccess _access;
        private readonly ISessionProvider _sessionProvider;

        public PeopleChangeGuard(IAbpSession abpSession, IGigGuideAccess access, ISessionProvider sessionProvider)
        {
            _abpSession = abpSession;
            _access = access;
            _sessionProvider = sessionProvider;
        }

        /// <summary>No user means the app itself: start-up, background jobs and Shesha's own registration.</summary>
        private bool IsUnlimited => _abpSession.UserId == null || _access.HasFullAccess;

        public void HandleEvent(EntityChangingEventData<Person> change)
        {
            if (IsUnlimited)
                return;

            var person = change.Entity;
            switch (change)
            {
                case EntityCreatingEventData<Person>:
                    if (!_access.IsOwner || person.User != null)
                        throw new AbpAuthorizationException("Only a club's owner can add people, and only without a login.");
                    return;

                case EntityDeletingEventData<Person>:
                    throw new AbpAuthorizationException("Only an administrator can delete people.");
            }

            var id = person.Id;
            var stored = _sessionProvider.QueryStored(session => session.Query<Person>()
                .Where(p => p.Id == id)
                .Select(p => new { UserId = (long?)p.User.Id, p.CreatorUserId })
                .FirstOrDefault());

            if (stored?.UserId != person.User?.Id)
                throw new AbpAuthorizationException("Only an administrator can change which login belongs to a person.");

            var isSelf = stored?.UserId == _abpSession.UserId;
            var isAddedByUser = stored?.UserId == null && stored?.CreatorUserId == _abpSession.UserId;
            if (!isSelf && !isAddedByUser && !IsInOwnedClub(id))
                throw new AbpAuthorizationException("You can only change your own details and those of your club's staff.");
        }

        public void HandleEvent(EntityChangingEventData<ShaRoleAppointment> change) => CheckAdmin();

        public void HandleEvent(EntityChangingEventData<ShaRolePermission> change) => CheckAdmin();

        private void CheckAdmin()
        {
            if (!IsUnlimited)
                throw new AbpAuthorizationException("Only an administrator can change roles.");
        }

        private bool IsInOwnedClub(Guid personId)
        {
            if (!_access.IsOwner || _access.ClubId is not { } clubId)
                return false;

            return _sessionProvider.QueryStored(session => session.Query<ClubMember>()
                .Any(m => m.Person.Id == personId && m.Club.Id == clubId && !m.IsDeleted));
        }
    }
}
