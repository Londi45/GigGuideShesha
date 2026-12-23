using Abp.Domain.Repositories;
using PrivaateEnterPrice.GigGuide.Application.Common;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Access;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain.Enums;
using System;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Accounts
{
    /// <summary>
    /// Lets a club owner sign up without an admin. The club starts switched off, so customers do not see it and
    /// the owner cannot use it until an admin has checked it and made it active.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AllowAnonymous)]
    public class SignUpAppService : SheshaAppServiceBase
    {
        private readonly IRepository<Club, Guid> _clubRepository;
        private readonly ClubAccountManager _accountManager;
        private readonly IGigGuideAccess _access;

        public SignUpAppService(IRepository<Club, Guid> clubRepository, ClubAccountManager accountManager, IGigGuideAccess access)
        {
            _clubRepository = clubRepository;
            _accountManager = accountManager;
            _access = access;
        }

        public async Task OwnerAsync(OwnerSignUpInput input)
        {
            input.Check();

            using (_access.RunAsSystem())
            {
                var club = await _clubRepository.InsertAsync(new Club
                {
                    Name = input.ClubName!.Trim(),
                    Email = input.EmailAddress!.Trim(),
                    Phone = input.MobileNumber?.Trim(),
                    IsActive = false
                });
                club.Owner = await _accountManager.CreateAsync(input, club, RefListClubRole.Owner, changePasswordAtFirstLogin: false);
                await CurrentUnitOfWork.SaveChangesAsync();
            }
        }
    }
}
