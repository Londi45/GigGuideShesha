using Abp.Authorization;
using Abp.Dependency;
using Abp.Domain.Entities;
using Abp.Events.Bus.Entities;
using Abp.Events.Bus.Handlers;
using NHibernate;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha.Domain;
using Shesha.NHibernate;
using System;
using System.Linq;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Application.EventHandlers
{
    /// <summary>
    /// Decides who may add, change or delete what. It runs whenever NHibernate saves one of these records, so it
    /// covers the generated endpoints, file uploads and our own services alike.
    /// Both the stored record and the new values are checked: nobody can take a record from another club or give one away.
    /// </summary>
    public class ClubChangeGuard : ITransientDependency,
        IEventHandler<EntityChangingEventData<Club>>,
        IEventHandler<EntityChangingEventData<Address>>,
        IEventHandler<EntityChangingEventData<StoredFile>>,
        IEventHandler<EntityChangingEventData<StoredFileVersion>>,
        IEventHandler<EntityChangingEventData<ClubMember>>,
        IEventHandler<EntityChangingEventData<Event>>,
        IEventHandler<EntityChangingEventData<Artist>>,
        IEventHandler<EntityChangingEventData<EntryType>>,
        IEventHandler<EntityChangingEventData<Discount>>,
        IEventHandler<EntityChangingEventData<StaffAssignment>>,
        IEventHandler<EntityChangingEventData<DoorEntry>>
    {
        private readonly IGigGuideAccess _access;
        private readonly ISessionProvider _sessionProvider;

        public ClubChangeGuard(IGigGuideAccess access, ISessionProvider sessionProvider)
        {
            _access = access;
            _sessionProvider = sessionProvider;
        }

        public void HandleEvent(EntityChangingEventData<Club> change)
        {
            if (_access.HasFullAccess)
                return;
            if (change is not EntityUpdatingEventData<Club>)
                throw Refuse("Only an administrator can add or delete clubs.");

            var club = change.Entity;
            CheckOwner(club.Id);

            var stored = ReadStored<Club, StoredClub>(club.Id, c => new StoredClub { IsActive = c.IsActive, OwnerId = c.Owner.Id });
            if (stored == null || stored.IsActive != club.IsActive || stored.OwnerId != club.Owner?.Id)
                throw Refuse("Only an administrator can change a club's owner or switch the club on or off.");
        }

        /// <summary>Addresses belong to Shesha and are used elsewhere too, so only the address of a club is checked.</summary>
        public void HandleEvent(EntityChangingEventData<Address> change)
        {
            if (change is EntityCreatingEventData<Address> || _access.HasFullAccess)
                return;

            var id = change.Entity.Id;
            var clubIds = _sessionProvider.QueryStored(session =>
                session.Query<Club>().Where(c => c.Address.Id == id && !c.IsDeleted).Select(c => c.Id).ToList());
            foreach (var clubId in clubIds)
                CheckOwner(clubId);
        }

        // Replacing a picture changes only the file, not the club or event it belongs to.
        public void HandleEvent(EntityChangingEventData<StoredFile> change) => CheckPicture(change.Entity.Id);

        public void HandleEvent(EntityChangingEventData<StoredFileVersion> change) => CheckPicture(change.Entity.File?.Id);

        private void CheckPicture(Guid? fileId)
        {
            if (fileId == null || _access.HasFullAccess)
                return;

            var id = fileId.Value;
            var clubIds = _sessionProvider.QueryStored(session =>
                session.Query<Club>().Where(c => c.Logo.Id == id || c.CoverImage.Id == id).Select(c => c.Id).ToList());
            foreach (var clubId in clubIds)
                CheckOwner(clubId);

            var eventClubIds = _sessionProvider.QueryStored(session =>
                session.Query<Event>().Where(e => e.Image.Id == id).Select(e => e.Club.Id).ToList());
            foreach (var clubId in eventClubIds)
                CheckMember(clubId);

            var artistClubIds = _sessionProvider.QueryStored(session =>
                session.Query<Artist>().Where(a => a.Photo.Id == id).Select(a => a.Event.Club.Id).ToList());
            foreach (var clubId in artistClubIds)
                CheckMember(clubId);
        }

        public void HandleEvent(EntityChangingEventData<ClubMember> change)
        {
            if (_access.HasFullAccess)
                return;

            var member = change.Entity;
            CheckOwner(member.Club?.Id);

            var role = member.Role;
            if (change is not EntityCreatingEventData<ClubMember>)
            {
                var stored = ReadStored<ClubMember, StoredMember>(member.Id, m => new StoredMember { ClubId = m.Club.Id, Role = m.Role });
                CheckOwner(stored?.ClubId);
                if (stored?.Role != RefListClubRole.Staff)
                    role = stored?.Role;
            }

            if (role != RefListClubRole.Staff)
                throw Refuse("Only an administrator can add, change or remove a club's owner.");
        }

        public void HandleEvent(EntityChangingEventData<Event> change)
        {
            if (_access.HasFullAccess)
                return;

            var entity = change.Entity;
            CheckMember(entity.Club?.Id);
            if (change is EntityCreatingEventData<Event>)
                return;

            var stored = ReadStored<Event, StoredEvent>(entity.Id, e => new StoredEvent { ClubId = e.Club.Id, Status = e.Status });
            CheckMember(stored?.ClubId);

            if (change is EntityDeletingEventData<Event> && !_access.IsOwner)
                throw Refuse("Staff cannot delete events. Ask the club's owner.");

            if (stored?.Status != entity.Status
                && entity.Status is RefListEventStatus.Cancelled or RefListEventStatus.Completed
                && !_access.IsOwner)
                throw Refuse("Staff cannot cancel or complete events. Ask the club's owner.");
        }

        public void HandleEvent(EntityChangingEventData<Artist> change) =>
            CheckEventPart(change, x => x.Event, x => x.Event.Club.Id, CheckMember);

        public void HandleEvent(EntityChangingEventData<EntryType> change) =>
            CheckEventPart(change, x => x.Event, x => x.Event.Club.Id, CheckMember);

        public void HandleEvent(EntityChangingEventData<Discount> change) =>
            CheckEventPart(change, x => x.Event, x => x.Event.Club.Id, CheckMember);

        public void HandleEvent(EntityChangingEventData<StaffAssignment> change) =>
            CheckEventPart(change, x => x.Event, x => x.Event.Club.Id, CheckOwner);

        public void HandleEvent(EntityChangingEventData<DoorEntry> change)
        {
            // Admins too: the history is only worth something when nobody can edit it.
            if (change is not EntityCreatingEventData<DoorEntry>)
                throw Refuse("The door history cannot be changed.");
            if (!_access.IsRunningAsSystem)
                throw Refuse("Use check-in and check-out to add to the door history.");
        }

        private void CheckEventPart<T>(
            EntityChangingEventData<T> change,
            Func<T, Event> getEvent,
            Expression<Func<T, Guid>> storedClubId,
            Action<Guid?> check)
            where T : class, IEntity<Guid>
        {
            if (_access.HasFullAccess)
                return;

            var eventId = getEvent(change.Entity)?.Id;
            check(eventId == null ? null : ReadStored<Event, StoredClubId>(eventId.Value, e => new StoredClubId { ClubId = e.Club.Id })?.ClubId);

            if (change is EntityCreatingEventData<T>)
                return;

            var id = change.Entity.Id;
            check(_sessionProvider.QueryStored(session =>
                session.Query<T>().Where(x => x.Id == id).Select(storedClubId).ToList()).Cast<Guid?>().FirstOrDefault());
        }

        private void CheckMember(Guid? clubId)
        {
            if (clubId == null || clubId != _access.ClubId)
                throw Refuse("You can only do this for your own club.");
        }

        private void CheckOwner(Guid? clubId)
        {
            CheckMember(clubId);
            if (!_access.IsOwner)
                throw Refuse("Only the club's owner can do this.");
        }

        private TResult? ReadStored<T, TResult>(Guid id, Expression<Func<T, TResult>> select)
            where T : class, IEntity<Guid>
            where TResult : class =>
            _sessionProvider.QueryStored(session => session.Query<T>().Where(x => x.Id == id).Select(select).FirstOrDefault());

        private static AbpAuthorizationException Refuse(string message) => new(message);

        private sealed class StoredClub
        {
            public bool IsActive { get; set; }
            public Guid? OwnerId { get; set; }
        }

        private sealed class StoredMember
        {
            public Guid ClubId { get; set; }
            public RefListClubRole? Role { get; set; }
        }

        private sealed class StoredEvent
        {
            public Guid ClubId { get; set; }
            public RefListEventStatus? Status { get; set; }
        }

        private sealed class StoredClubId
        {
            public Guid ClubId { get; set; }
        }
    }
}
