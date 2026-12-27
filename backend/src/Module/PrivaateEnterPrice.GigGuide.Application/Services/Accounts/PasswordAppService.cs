using Abp.UI;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha;
using Shesha.Authorization;
using Shesha.Authorization.Users;
using Shesha.Domain.Enums;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>Lets everybody change their own password. Shesha's own service only lets people who manage users.</summary>
    [SheshaAuthorize(RefListPermissionedAccess.AnyAuthenticated)]
    public class PasswordAppService : SheshaAppServiceBase
    {
        private readonly UserManager _userManager;
        private readonly LogInManager _logInManager;

        public PasswordAppService(UserManager userManager, LogInManager logInManager)
        {
            _userManager = userManager;
            _logInManager = logInManager;
        }

        /// <summary>Ends every sign-in of this person, so the page signs in again with the new password.</summary>
        /// <returns>The name to sign in with</returns>
        public async Task<string> ChangeAsync(ChangePasswordInput input)
        {
            input.Check();

            var userId = AbpSession.UserId!.Value;
            var userName = (await _userManager.GetUserByIdAsync(userId)).UserName;
            // Through the login, so that guessing locks the account like it does on the sign-in page
            var signIn = await _logInManager.LoginAsync(userName, input.CurrentPassword!);
            if (!signIn.IsSuccess)
                throw new UserFriendlyException("The password you have now is not right.");

            var user = await _userManager.GetUserByIdAsync(userId);
            var result = await _userManager.ChangePasswordAsync(user, input.NewPassword!);
            if (!result.Succeeded)
                throw new UserFriendlyException(string.Join(" ", result.Errors.Select(e => e.Description)));

            user.RequireChangePassword = false;
            return userName;
        }
    }
}
