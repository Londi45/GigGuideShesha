using Abp.Domain.Repositories;
using Abp.UI;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain.Enums;
using System;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Events
{
    /// <summary>
    /// Moves an event from one status to the next. Which moves are allowed is in <see cref="EventStatusRules"/>,
    /// and who may make them is in ClubChangeGuard.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AnyAuthenticated)]
    public class EventStatusAppService : SheshaAppServiceBase
    {
        private readonly IRepository<Event, Guid> _eventRepository;

        public EventStatusAppService(IRepository<Event, Guid> eventRepository)
        {
            _eventRepository = eventRepository;
        }

        public Task PublishAsync(Guid id) => ChangeStatusAsync(id, RefListEventStatus.Published);

        public Task CancelAsync(Guid id) => ChangeStatusAsync(id, RefListEventStatus.Cancelled);

        public Task CompleteAsync(Guid id) => ChangeStatusAsync(id, RefListEventStatus.Completed);

        private async Task ChangeStatusAsync(Guid id, RefListEventStatus newStatus)
        {
            var entity = await _eventRepository.FirstOrDefaultAsync(id)
                ?? throw new UserFriendlyException("This event no longer exists.");

            var currentStatus = entity.Status ?? RefListEventStatus.Draft;
            if (currentStatus == newStatus || !EventStatusRules.CanChange(currentStatus, newStatus))
                throw new UserFriendlyException(
                    $"This event is {currentStatus}, so it cannot be {newStatus.ToString().ToLowerInvariant()}.");

            entity.Status = newStatus;
            await _eventRepository.UpdateAsync(entity);
        }
    }
}
