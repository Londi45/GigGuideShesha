using Abp.Domain.Repositories;
using Abp.UI;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain.Enums;
using System;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>
    /// Lets an owner give a staff member of their club a login. Staff are added by their club, they cannot sign up
    /// themselves: otherwise anybody could make themselves staff of any club.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AnyAuthenticated)]
    public class StaffAccountAppService : SheshaAppServiceBase
    {
        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly ClubAccountManager _accountManager;
        private readonly IGigGuideAccess _access;

        public StaffAccountAppService(IRepository<Club, Guid> clubRepository, ClubAccountManager accountManager, IGigGuideAccess access)
        {
            _clubRepository = clubRepository;
            _accountManager = accountManager;
            _access = access;
        }

        public async Task CreateAsync(Guid clubId, AccountInput input)
        {
            input.Check();

            if (!_access.HasFullAccess && !_access.IsOwner)
                throw new UserFriendlyException("Only the club's owner can add staff.");

            // Finds only the user's own club, or any club for an admin
            var club = await _clubRepository.FirstOrDefaultAsync(clubId)
                ?? throw new UserFriendlyException("This club no longer exists.");

            // Owners may not create logins themselves (see PeopleChangeGuard), only through here.
            using (_access.RunAsSystem())
            {
                await _accountManager.CreateAsync(input, club, RefListClubRole.Staff, changePasswordAtFirstLogin: true);
                await CurrentUnitOfWork.SaveChangesAsync();
            }
        }
    }
}
