using Abp.Dependency;
using Abp.Domain.Repositories;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using Shesha.Authorization.Users;
using Shesha.Domain;
using System;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>Creates a login and the person behind it and, for owners and staff, their place in a club.</summary>
    public class ClubAccountManager : ITransientDependency
    {
        private readonly UserManager _userManager;
        private readonly IRepository<Person, Guid> _personRepository;
        private readonly IRepository<ClubMember, Guid> _memberRepository;

        public ClubAccountManager(
            UserManager userManager,
            IRepository<Person, Guid> personRepository,
            IRepository<ClubMember, Guid> memberRepository)
        {
            _userManager = userManager;
            _personRepository = personRepository;
            _memberRepository = memberRepository;
        }

        public async Task<Person> CreateAsync(AccountInput input, Club club, RefListClubRole role, bool changePasswordAtFirstLogin)
        {
            var person = await CreatePersonAsync(input, changePasswordAtFirstLogin);
            await _memberRepository.InsertAsync(new ClubMember { Person = person, Club = club, Role = role });
            return person;
        }

        /// <param name="changePasswordAtFirstLogin">True when somebody else chose the password.</param>
        public async Task<Person> CreatePersonAsync(AccountInput input, bool changePasswordAtFirstLogin)
        {
            var email = input.EmailAddress!.Trim();
            var user = await _userManager.CreateUserAsync(
                email, true, input.Password!, input.Password!, input.FirstName!.Trim(), input.LastName!.Trim(),
                input.MobileNumber?.Trim(), email, changePasswordAtFirstLogin, null);

            return await _personRepository.InsertAsync(new Person
            {
                FirstName = input.FirstName.Trim(),
                LastName = input.LastName.Trim(),
                EmailAddress1 = email,
                MobileNumber1 = input.MobileNumber?.Trim(),
                User = user
            });
        }
    }
}
