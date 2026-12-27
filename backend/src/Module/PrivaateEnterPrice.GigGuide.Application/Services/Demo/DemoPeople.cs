using Abp.Dependency;
using Abp.Domain.Repositories;
using Abp.Timing;
using Abp.UI;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos;
using PrivaateEnterPrice.GigGuide.Application.Services.Demo.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using Shesha.Authorization.Users;
using Shesha.Domain;
using Shesha.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Demo
{
    /// <summary>
    /// Invented people for the demo clubs: four who can sign in, and guests without a login who say they are going.
    /// The logins stay when the demo is cleared, because a username cannot be used twice, but they are switched off.
    /// </summary>
    public class DemoPeople : ITransientDependency
    {
        /// <summary>
        /// Demo clubs and people are recognised by their email address. The domain is reserved for examples, so nobody
        /// real ever has it.
        /// </summary>
        public const string EmailDomain = "@demo.gigguide.example";

        /// <summary>The club that the demo owner and staff member work for.</summary>
        private const string MainClub = "velvet-taxi" + EmailDomain;
        private const string GuestEmail = "guest-";
        private const int Guests = 45;
        private const int DoorEntries = 24;

        private static readonly string[] FirstNames = ["Naledi", "Thabo", "Ayesha", "Pieter", "Zanele", "Kagiso", "Megan", "Sizwe", "Priya", "Lwazi", "Annika", "Bongani"];
        private static readonly string[] LastNames = ["Mokoena", "Naidoo", "Botha", "Dlamini", "Jacobs", "Khumalo", "Pillay", "Van Wyk"];

        private readonly UserManager _userManager;
        private readonly ClubAccountManager _accountManager;
        private readonly IRepository<User, long> _userRepository;
        private readonly IRepository<Person, Guid> _personRepository;
        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly IRepository<ClubMember, Guid> _memberRepository;
        private readonly IRepository<Event, Guid> _eventRepository;
        private readonly IRepository<StaffAssignment, Guid> _assignmentRepository;
        private readonly IRepository<DoorEntry, Guid> _doorEntryRepository;
        private readonly IRepository<FavouriteClub, Guid> _favouriteRepository;
        private readonly IRepository<PlannedGig, Guid> _plannedRepository;

        public DemoPeople(
            UserManager userManager,
            ClubAccountManager accountManager,
            IRepository<User, long> userRepository,
            IRepository<Person, Guid> personRepository,
            IRepository<Club, Guid> clubRepository,
            IRepository<ClubMember, Guid> memberRepository,
            IRepository<Event, Guid> eventRepository,
            IRepository<StaffAssignment, Guid> assignmentRepository,
            IRepository<DoorEntry, Guid> doorEntryRepository,
            IRepository<FavouriteClub, Guid> favouriteRepository,
            IRepository<PlannedGig, Guid> plannedRepository)
        {
            _userManager = userManager;
            _accountManager = accountManager;
            _userRepository = userRepository;
            _personRepository = personRepository;
            _clubRepository = clubRepository;
            _memberRepository = memberRepository;
            _eventRepository = eventRepository;
            _assignmentRepository = assignmentRepository;
            _doorEntryRepository = doorEntryRepository;
            _favouriteRepository = favouriteRepository;
            _plannedRepository = plannedRepository;
        }

        public async Task<DemoLoginsDto> AddAsync()
        {
            var password = $"Demo-{RandomNumberGenerator.GetString("abcdefghjkmnpqrstuvwxyz23456789", 10)}";
            var owner = await LoginAsync("owner", "Olwethu", "Owner", password);
            var staff = await LoginAsync("staff", "Sipho", "Staff", password);
            var customer = await LoginAsync("customer", "Cleo", "Customer", password);
            var newOwner = await LoginAsync("new-owner", "Nomsa", "New", password);

            var club = await _clubRepository.GetAll().FirstAsync(c => c.Email == MainClub);
            club.Owner = owner;
            await _memberRepository.InsertAsync(new ClubMember { Club = club, Person = owner, Role = RefListClubRole.Owner });
            await _memberRepository.InsertAsync(new ClubMember { Club = club, Person = staff, Role = RefListClubRole.Staff });

            var waiting = await _clubRepository.InsertAsync(new Club
            {
                Name = "The Waiting Room", Email = "waiting-room" + EmailDomain, IsActive = false, Owner = newOwner
            });
            await _memberRepository.InsertAsync(new ClubMember { Club = waiting, Person = newOwner, Role = RefListClubRole.Owner });

            await AddNightsAsync(club, staff);
            await AddCustomerAsync(customer);
            await AddGuestsAsync();

            return new DemoLoginsDto
            {
                Password = password,
                Logins =
                [
                    Describe("Club owner", owner, "Velvet Taxi: a gig running now, a draft, a cancelled one and past ones, the door and the team"),
                    Describe("Staff", staff, "The same club, without the owner's buttons. Check guests in at the door"),
                    Describe("Customer", customer, "My nights: clubs they follow, gigs they are going to and one that was cancelled"),
                    Describe("New owner", newOwner, "The waiting page. Sign in as admin, open The Waiting Room and make it active"),
                ]
            };
        }

        /// <summary>Everything that belongs to the demo clubs or the demo people, except the clubs and gigs themselves.</summary>
        public async Task RemoveAsync(List<Guid> clubIds)
        {
            var personIds = await _personRepository.GetAll().Where(p => p.EmailAddress1.EndsWith(EmailDomain)).Select(p => p.Id).ToListAsync();

            // Also what real customers kept about demo clubs
            await _plannedRepository.DeleteAsync(p => clubIds.Contains(p.Event.Club.Id) || personIds.Contains(p.Person.Id));
            await _favouriteRepository.DeleteAsync(f => clubIds.Contains(f.Club.Id) || personIds.Contains(f.Person.Id));
            await _memberRepository.DeleteAsync(m => clubIds.Contains(m.Club.Id) || personIds.Contains(m.Person.Id));
            await _personRepository.DeleteAsync(p => p.EmailAddress1.StartsWith(GuestEmail) && p.EmailAddress1.EndsWith(EmailDomain));
            foreach (var user in await _userRepository.GetAll().Where(u => u.EmailAddress.EndsWith(EmailDomain)).ToListAsync())
                user.IsActive = false;
        }

        private static DemoLoginDto Describe(string role, Person person, string shows) =>
            new() { Role = role, EmailAddress = person.EmailAddress1, Shows = shows };

        private async Task<Person> LoginAsync(string name, string firstName, string lastName, string password)
        {
            var email = name + EmailDomain;
            var person = await _personRepository.GetAll().FirstOrDefaultAsync(p => p.EmailAddress1 == email && p.User != null);
            if (person == null)
                return await _accountManager.CreatePersonAsync(
                    new AccountInput { FirstName = firstName, LastName = lastName, EmailAddress = email, Password = password },
                    changePasswordAtFirstLogin: false);

            var user = await _userManager.GetUserByIdAsync(person.User.Id);
            var result = await _userManager.ChangePasswordAsync(user, password);
            if (!result.Succeeded)
                throw new UserFriendlyException(string.Join(" ", result.Errors.Select(e => e.Description)));
            user.IsActive = true;
            user.AccessFailedCount = 0;
            user.LockoutEndDateUtc = null;
            return person;
        }

        /// <summary>Puts the staff member on every night of the club, and some guests through the door of the one running now.</summary>
        private async Task AddNightsAsync(Club club, Person staff)
        {
            var now = Clock.Now;
            var gigs = await _eventRepository.GetAll()
                .Where(e => e.Club.Id == club.Id && e.Status == RefListEventStatus.Published)
                .ToListAsync();
            foreach (var gig in gigs)
                await _assignmentRepository.InsertAsync(new StaffAssignment { Event = gig, Person = staff });

            foreach (var gig in gigs.Where(g => g.StartDateTime <= now && g.EndDateTime > now))
                for (var i = 0; i < DoorEntries; i++)
                    await _doorEntryRepository.InsertAsync(new DoorEntry
                    {
                        Event = gig,
                        Action = i % 6 == 0 ? RefListDoorAction.CheckOut : RefListDoorAction.CheckIn,
                        Gender = i % 2 == 0 ? RefListGender.Female : RefListGender.Male,
                        EntryTime = now.AddMinutes(-2 * i - 1),
                        RecordedBy = staff
                    });
        }

        private async Task AddCustomerAsync(Person customer)
        {
            string[] follows = ["velvet-taxi", "roof-27", "kwa-moonlight", "salt-room", "gold-dust"];
            foreach (var club in await _clubRepository.GetAll().Where(c => c.Email.EndsWith(EmailDomain)).ToListAsync())
                if (follows.Contains(club.Email.Replace(EmailDomain, "")))
                    await _favouriteRepository.InsertAsync(new FavouriteClub { Person = customer, Club = club });

            string[] plans = ["Back Seat Amapiano", "Sundown Sessions", "Midnight Over Jozi", "Power Cut Party"];
            foreach (var gig in await DemoGigs().Where(e => plans.Contains(e.Name)).ToListAsync())
                await _plannedRepository.InsertAsync(new PlannedGig { Person = customer, Event = gig });
        }

        /// <summary>Some gigs are popular and some are not, so that the numbers look real.</summary>
        private async Task AddGuestsAsync()
        {
            var guests = new List<Person>();
            for (var i = 0; i < Guests; i++)
                guests.Add(await _personRepository.InsertAsync(new Person
                {
                    FirstName = FirstNames[i % FirstNames.Length],
                    LastName = LastNames[i * 3 % LastNames.Length],
                    EmailAddress1 = $"{GuestEmail}{i + 1}{EmailDomain}"
                }));

            var gigs = await DemoGigs().Where(e => e.Status == RefListEventStatus.Published).OrderBy(e => e.StartDateTime).ThenBy(e => e.Name).ToListAsync();
            for (var i = 0; i < gigs.Count; i += 2)
                foreach (var guest in guests.Take(3 + i * 17 % (Guests - 3)))
                    await _plannedRepository.InsertAsync(new PlannedGig { Person = guest, Event = gigs[i] });
        }

        private IQueryable<Event> DemoGigs() => _eventRepository.GetAll().Where(e => e.Club.Email.EndsWith(EmailDomain));
    }
}
