using Abp.Dependency;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.DependencyInjection;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts;
using Shesha.Authorization.Users;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Common.Authorization
{
    /// <summary>
    /// A token stays valid until it expires, whatever happens to the account. This makes it stop within a minute after
    /// the password is changed or the account is switched off, so a stolen token does not live on.
    /// </summary>
    public class TokenGuard : ITransientDependency
    {
        private const string StampClaim = "AspNet.Identity.SecurityStamp";

        private readonly IRepository<User, long> _userRepository;
        private readonly IUnitOfWorkManager _unitOfWorkManager;
        private readonly SignInCache _signIns;

        public TokenGuard(IRepository<User, long> userRepository, IUnitOfWorkManager unitOfWorkManager, SignInCache signIns)
        {
            _userRepository = userRepository;
            _unitOfWorkManager = unitOfWorkManager;
            _signIns = signIns;
        }

        public static async Task CheckAsync(TokenValidatedContext context)
        {
            var guard = context.HttpContext.RequestServices.GetRequiredService<TokenGuard>();
            if (!await guard.IsValidAsync(context.Principal))
                context.Fail("This sign-in has ended.");
        }

        private async Task<bool> IsValidAsync(ClaimsPrincipal? principal)
        {
            if (!long.TryParse(principal?.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
                return false;

            var stamp = principal!.FindFirstValue(StampClaim);
            if (string.IsNullOrEmpty(stamp))
                return false;
            if (await _signIns.IsKnownAsync(userId, stamp))
                return true;

            if (stamp != await ReadStampAsync(userId))
                return false;
            await _signIns.RememberAsync(userId, stamp);
            return true;
        }

        /// <summary>Empty when the account is gone or switched off.</summary>
        private async Task<string> ReadStampAsync(long userId)
        {
            using var unitOfWork = _unitOfWorkManager.Begin();
            var stamp = await _userRepository.GetAll().Where(u => u.Id == userId && u.IsActive).Select(u => u.SecurityStamp).FirstOrDefaultAsync();
            await unitOfWork.CompleteAsync();
            return stamp ?? "";
        }
    }
}
