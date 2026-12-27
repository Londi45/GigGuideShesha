using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.UI;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha;
using Shesha.Authorization;
using Shesha.Authorization.Users;
using Shesha.Domain;
using Shesha.Domain.Enums;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>Everybody with a login, for administrators only.</summary>
    [SheshaAuthorize(RefListPermissionedAccess.AnyAuthenticated)]
    public class PeopleAppService : SheshaAppServiceBase
    {
        private const string BuiltInAdmin = "admin";
        private const string AdminRole = "System Administrator";

        private readonly IRepository<Person, Guid> _personRepository;
        private readonly IRepository<ClubMember, Guid> _memberRepository;
        private readonly IRepository<ShaRoleAppointedPerson, Guid> _appointmentRepository;
        private readonly UserManager _userManager;
        private readonly SignInCache _signIns;
        private readonly IGigGuideAccess _access;

        public PeopleAppService(
            IRepository<Person, Guid> personRepository,
            IRepository<ClubMember, Guid> memberRepository,
            IRepository<ShaRoleAppointedPerson, Guid> appointmentRepository,
            UserManager userManager,
            SignInCache signIns,
            IGigGuideAccess access)
        {
            _personRepository = personRepository;
            _memberRepository = memberRepository;
            _appointmentRepository = appointmentRepository;
            _userManager = userManager;
            _signIns = signIns;
            _access = access;
        }

        /// <summary>The newest accounts first.</summary>
        public async Task<PeoplePageDto> GetAllAsync(PeopleInput input)
        {
            CheckAdmin();
            input.Check();

            var query = _personRepository.GetAll().Where(p => p.User != null && !p.User.IsDeleted);
            if (!string.IsNullOrWhiteSpace(input.Search))
            {
                var search = input.Search.Trim().ToLowerInvariant();
                query = query.Where(p => (p.FirstName + " " + p.LastName).ToLower().Contains(search)
                                         || p.User.UserName.ToLower().Contains(search)
                                         || p.User.EmailAddress.ToLower().Contains(search));
            }

            var totalCount = await query.CountAsync();
            var people = await query
                .OrderByDescending(p => p.User.CreationTime).ThenBy(p => p.Id)
                .Skip(input.SkipCount).Take(input.MaxResultCount)
                .Select(p => new
                {
                    p.Id, p.FirstName, p.LastName, p.MobileNumber1,
                    UserId = p.User.Id, p.User.UserName, p.User.EmailAddress, p.User.IsActive, p.User.LastLoginDate
                })
                .ToListAsync();

            var ids = people.Select(p => p.Id).ToList();
            var members = await _memberRepository.GetAll()
                .Where(m => ids.Contains(m.Person.Id) && !m.Club.IsDeleted)
                .Select(m => new { PersonId = m.Person.Id, m.Role, Club = m.Club.Name })
                .ToListAsync();
            var admins = await _appointmentRepository.GetAll()
                .Where(a => ids.Contains(a.Person.Id) && a.Role.Name == AdminRole)
                .Select(a => a.Person.Id)
                .ToListAsync();

            return new PeoplePageDto
            {
                TotalCount = totalCount,
                Items = people.Select(p => new AccountDto
                {
                    UserId = p.UserId,
                    Name = $"{p.FirstName} {p.LastName}".Trim(),
                    EmailAddress = p.EmailAddress ?? p.UserName,
                    MobileNumber = p.MobileNumber1,
                    Role = IsBuiltInAdmin(p.UserName) || admins.Contains(p.Id)
                        ? "Admin"
                        : members.Where(m => m.PersonId == p.Id)
                            .Select(m => $"{(m.Role == RefListClubRole.Owner ? "Owner" : "Staff")} of {m.Club}")
                            .FirstOrDefault() ?? "Customer",
                    IsActive = p.IsActive,
                    IsMe = p.UserId == AbpSession.UserId,
                    LastSignIn = p.LastLoginDate
                }).ToList()
            };
        }

        /// <summary>For somebody who forgot theirs. They choose their own as soon as they sign in with it.</summary>
        public async Task SetPasswordAsync(SetPasswordInput input)
        {
            CheckAdmin();
            input.Check();

            var user = await FindSomebodyElseAsync(input.UserId!.Value);
            var result = await _userManager.ChangePasswordAsync(user, input.NewPassword!);
            if (!result.Succeeded)
                throw new UserFriendlyException(string.Join(" ", result.Errors.Select(e => e.Description)));

            user.RequireChangePassword = true;
            user.AccessFailedCount = 0;
            user.LockoutEndDateUtc = null;
            await EndSignInsAsync(user);
        }

        /// <summary>Somebody whose account is switched off cannot sign in, and is signed out at once.</summary>
        public async Task SwitchAsync(SwitchAccountInput input)
        {
            CheckAdmin();
            input.Check();

            var user = await FindSomebodyElseAsync(input.UserId!.Value);
            if (IsBuiltInAdmin(user.UserName))
                throw new UserFriendlyException("The main admin account always stays on.");
            user.IsActive = input.IsActive!.Value;
            await EndSignInsAsync(user);
        }

        private async Task EndSignInsAsync(User user)
        {
            await CurrentUnitOfWork.SaveChangesAsync();
            await _signIns.ForgetAsync(user.Id);
        }

        private async Task<User> FindSomebodyElseAsync(long userId)
        {
            if (userId == AbpSession.UserId)
                throw new UserFriendlyException("This is your own account. Use Change password in the menu.");
            return await _userManager.GetUserByIdAsync(userId);
        }

        private static bool IsBuiltInAdmin(string? userName) => string.Equals(userName, BuiltInAdmin, StringComparison.OrdinalIgnoreCase);

        private void CheckAdmin()
        {
            if (!_access.HasFullAccess)
                throw new AbpAuthorizationException("Only an administrator can manage accounts.");
        }
    }
}
