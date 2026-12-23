using Abp.Domain.Repositories;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha;
using Shesha.Authorization;
using Shesha.Domain.Enums;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>Tells the front end which pages to show. What a user may really do is decided by ClubChangeGuard.</summary>
    [SheshaAuthorize(RefListPermissionedAccess.AnyAuthenticated)]
    public class MyAccessAppService : SheshaAppServiceBase
    {
        private readonly IGigGuideAccess _access;
        private readonly IRepository<ClubMember, Guid> _memberRepository;

        public MyAccessAppService(IGigGuideAccess access, IRepository<ClubMember, Guid> memberRepository)
        {
            _access = access;
            _memberRepository = memberRepository;
        }

        public async Task<MyAccessDto> GetAsync()
        {
            var access = new MyAccessDto
            {
                IsAdmin = _access.HasFullAccess,
                ClubId = _access.ClubId,
                IsOwner = _access.IsOwner
            };

            if (!access.IsAdmin && access.ClubId == null)
            {
                var userId = AbpSession.UserId;
                // An inactive club is hidden from everybody but the admins
                using var _ = _access.RunAsSystem();
                access.IsWaitingForClub = await _memberRepository.GetAll()
                    .AnyAsync(m => m.Person.User.Id == userId && !m.Club.IsActive && !m.Club.IsDeleted);
            }

            return access;
        }
    }
}
