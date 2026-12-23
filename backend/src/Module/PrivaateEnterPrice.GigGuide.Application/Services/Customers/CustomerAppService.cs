using Abp.Domain.Repositories;
using Abp.Timing;
using Abp.UI;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Customers.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain;
using Shesha.Domain.Enums;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Customers
{
    /// <summary>
    /// For customers with a login: the clubs they follow and the gigs they are going to. Always about the signed-in
    /// person, so there is no way to ask about somebody else. Owners and staff go out too, and can use it as well.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AnyAuthenticated)]
    public class CustomerAppService : SheshaAppServiceBase
    {
        private const int MaxClubs = 50;
        private const int MaxGigs = 50;

        private readonly IRepository<FavouriteClub, Guid> _favouriteRepository;
        private readonly IRepository<PlannedGig, Guid> _plannedRepository;
        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly IRepository<Event, Guid> _eventRepository;
        private readonly IGigGuideAccess _access;

        public CustomerAppService(
            IRepository<FavouriteClub, Guid> favouriteRepository,
            IRepository<PlannedGig, Guid> plannedRepository,
            IRepository<Club, Guid> clubRepository,
            IRepository<Event, Guid> eventRepository,
            IGigGuideAccess access)
        {
            _favouriteRepository = favouriteRepository;
            _plannedRepository = plannedRepository;
            _clubRepository = clubRepository;
            _eventRepository = eventRepository;
            _access = access;
        }

        public async Task<CustomerDto> GetMineAsync()
        {
            var person = await MeAsync();
            // Clubs and events are hidden from people who do not work there
            using var _ = _access.RunAsSystem();

            var now = Clock.Now;
            var clubIds = await Favourites(person).Where(f => f.Club.IsActive && !f.Club.IsDeleted).Select(f => f.Club.Id).ToListAsync();
            var gigs = await Planned(person)
                .Where(p => p.Event.EndDateTime >= now && !p.Event.IsDeleted)
                .OrderBy(p => p.Event.StartDateTime)
                .Select(p => new { p.Event.Id, p.Event.Name, p.Event.Status, p.Event.StartDateTime, ClubName = p.Event.Club.Name })
                .ToListAsync();

            return new CustomerDto
            {
                FirstName = person.FirstName,
                ClubIds = clubIds,
                GigIds = gigs.Where(g => g.Status == RefListEventStatus.Published).Select(g => g.Id).ToList(),
                Cancelled = gigs.Where(g => g.Status == RefListEventStatus.Cancelled)
                    .Select(g => new CancelledGigDto { Id = g.Id, Name = g.Name, ClubName = g.ClubName, StartDateTime = g.StartDateTime })
                    .ToList()
            };
        }

        public async Task FollowClubAsync(Guid id)
        {
            var person = await MeAsync();
            using var _ = _access.RunAsSystem();

            if (await Favourites(person).AnyAsync(f => f.Club.Id == id))
                return;
            var club = await _clubRepository.GetAll().FirstOrDefaultAsync(c => c.Id == id && c.IsActive)
                ?? throw new UserFriendlyException("This club is not available any more.");
            if (await Favourites(person).CountAsync() >= MaxClubs)
                throw new UserFriendlyException($"You can follow up to {MaxClubs} clubs. Stop following one first.");

            await _favouriteRepository.InsertAsync(new FavouriteClub { Person = person, Club = club });
        }

        public async Task UnfollowClubAsync(Guid id)
        {
            var person = await MeAsync();
            using var _ = _access.RunAsSystem();

            var favourite = await Favourites(person).FirstOrDefaultAsync(f => f.Club.Id == id);
            if (favourite != null)
                await _favouriteRepository.DeleteAsync(favourite);
        }

        public async Task PlanGigAsync(Guid id)
        {
            var person = await MeAsync();
            using var _ = _access.RunAsSystem();

            if (await Planned(person).AnyAsync(p => p.Event.Id == id))
                return;
            var now = Clock.Now;
            var gig = await _eventRepository.GetAll()
                    .FirstOrDefaultAsync(e => e.Id == id && e.Status == RefListEventStatus.Published && e.EndDateTime >= now && e.Club.IsActive)
                ?? throw new UserFriendlyException("This gig is not available any more.");
            if (await Planned(person).CountAsync(p => p.Event.EndDateTime >= now) >= MaxGigs)
                throw new UserFriendlyException($"You can plan up to {MaxGigs} gigs at a time.");

            await _plannedRepository.InsertAsync(new PlannedGig { Person = person, Event = gig });
        }

        public async Task UnplanGigAsync(Guid id)
        {
            var person = await MeAsync();
            using var _ = _access.RunAsSystem();

            var planned = await Planned(person).FirstOrDefaultAsync(p => p.Event.Id == id);
            if (planned != null)
                await _plannedRepository.DeleteAsync(planned);
        }

        // With the person's own id in the query: as the system, the specifications let everybody's records through.
        private IQueryable<FavouriteClub> Favourites(Person person) =>
            _favouriteRepository.GetAll().Where(f => f.Person.Id == person.Id);

        private IQueryable<PlannedGig> Planned(Person person) =>
            _plannedRepository.GetAll().Where(p => p.Person.Id == person.Id);

        private async Task<Person> MeAsync() =>
            await GetCurrentPersonAsync() ?? throw new UserFriendlyException("Sign in again to continue.");
    }
}
