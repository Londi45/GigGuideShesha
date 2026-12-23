using Abp.Domain.Repositories;
using Abp.Timing;
using Abp.UI;
using PrivaateEnterPrice.GigGuide.Application.Services.Doors.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain.Enums;
using Shesha.NHibernate;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Doors
{
    /// <summary>
    /// Counts people in and out at the door of a published event. For the owner and staff of the event's club, and admins.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AnyAuthenticated)]
    public class DoorAppService : SheshaAppServiceBase
    {
        private readonly IRepository<Event, Guid> _eventRepository;
        private readonly IRepository<DoorEntry, Guid> _doorEntryRepository;
        private readonly ISessionProvider _sessionProvider;
        private readonly IGigGuideAccess _access;

        public DoorAppService(
            IRepository<Event, Guid> eventRepository,
            IRepository<DoorEntry, Guid> doorEntryRepository,
            ISessionProvider sessionProvider,
            IGigGuideAccess access)
        {
            _eventRepository = eventRepository;
            _doorEntryRepository = doorEntryRepository;
            _sessionProvider = sessionProvider;
            _access = access;
        }

        public async Task<DoorCountDto> GetCountAsync(Guid eventId)
        {
            await GetEventAsync(eventId);
            return ReadCount(eventId);
        }

        public Task<DoorCountDto> CheckInAsync(DoorInput input) =>
            RecordAsync(input, RefListDoorAction.CheckIn);

        public Task<DoorCountDto> CheckOutAsync(DoorInput input) =>
            RecordAsync(input, RefListDoorAction.CheckOut);

        private async Task<DoorCountDto> RecordAsync(DoorInput input, RefListDoorAction action)
        {
            input.Check();
            var eventId = input.EventId!.Value;
            var gender = input.Gender!.Value;
            var counter = gender switch
            {
                RefListGender.Male => nameof(Event.LiveMaleCount),
                RefListGender.Female => nameof(Event.LiveFemaleCount),
                _ => throw new UserFriendlyException("Choose male or female.")
            };

            var entity = await GetEventAsync(eventId);
            if (entity.Status != RefListEventStatus.Published)
                throw new UserFriendlyException("People can only be checked in or out of a published event.");

            // The database does the adding, so two phones at the door cannot overwrite each other's count.
            var change = action == RefListDoorAction.CheckIn ? $"{counter} + 1" : $"{counter} - 1";
            var condition = action == RefListDoorAction.CheckIn ? "" : $" and {counter} > 0";
            var changed = await _sessionProvider.Session
                .CreateQuery($"update {typeof(Event).FullName} set {counter} = {change} where Id = :id{condition}")
                .SetParameter("id", eventId)
                .ExecuteUpdateAsync();
            if (changed == 0)
                throw new UserFriendlyException($"No {gender.ToString().ToLowerInvariant()} guests are checked in, so nobody can be checked out.");

            var recordedBy = await GetCurrentPersonAsync();
            using (_access.RunAsSystem())
            {
                await _doorEntryRepository.InsertAsync(new DoorEntry
                {
                    Event = entity,
                    Action = action,
                    Gender = gender,
                    EntryTime = Clock.Now,
                    RecordedBy = recordedBy
                });
                await CurrentUnitOfWork.SaveChangesAsync();
            }

            return ReadCount(eventId);
        }

        private async Task<Event> GetEventAsync(Guid eventId) =>
            await _eventRepository.FirstOrDefaultAsync(eventId)
                ?? throw new UserFriendlyException("This event no longer exists.");

        private DoorCountDto ReadCount(Guid eventId) =>
            _sessionProvider.QueryStored(session => session.Query<Event>()
                .Where(e => e.Id == eventId)
                .Select(e => new DoorCountDto
                {
                    EventName = e.Name,
                    Status = e.Status,
                    MaleCount = e.LiveMaleCount,
                    FemaleCount = e.LiveFemaleCount,
                    Capacity = e.Capacity
                })
                .First());
    }
}
