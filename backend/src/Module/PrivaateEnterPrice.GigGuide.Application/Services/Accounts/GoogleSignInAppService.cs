using Abp.Authorization.Users;
using Abp.Domain.Repositories;
using Abp.UI;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha;
using Shesha.Authorization;
using Shesha.Authorization.Users;
using Shesha.Domain.Enums;
using System;
using System.Linq;
using System.Security.Cryptography;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>
    /// The first step of signing in with Google: finds the Gig Guide account that belongs to a Google account, or
    /// creates a customer. After this, TokenAuth/ExternalAuthenticate gives the token.
    /// </summary>
    [SheshaAuthorize(RefListPermissionedAccess.AllowAnonymous)]
    public class GoogleSignInAppService : SheshaAppServiceBase
    {
        private readonly GoogleTokenVerifier _verifier;
        private readonly ClubAccountManager _accountManager;
        private readonly LogInManager _logInManager;
        private readonly IRepository<User, long> _userRepository;
        private readonly IRepository<UserLogin, long> _loginRepository;
        private readonly IGigGuideAccess _access;

        public GoogleSignInAppService(
            GoogleTokenVerifier verifier,
            ClubAccountManager accountManager,
            LogInManager logInManager,
            IRepository<User, long> userRepository,
            IRepository<UserLogin, long> loginRepository,
            IGigGuideAccess access)
        {
            _verifier = verifier;
            _accountManager = accountManager;
            _logInManager = logInManager;
            _userRepository = userRepository;
            _loginRepository = loginRepository;
            _access = access;
        }

        public async Task<GoogleSignInDto> PrepareAsync(GoogleSignInInput input)
        {
            input.Check();
            var account = await _verifier.VerifyAsync(input.Credential!);
            var ready = new GoogleSignInDto { ProviderKey = account.Id, EmailAddress = account.EmailAddress };

            using var _ = _access.RunAsSystem();

            if (await _loginRepository.GetAll().AnyAsync(l => l.LoginProvider == GoogleAuthProviderApi.Name && l.ProviderKey == account.Id))
                return ready;

            var email = account.EmailAddress.ToUpperInvariant();
            var user = await _userRepository.GetAll()
                .FirstOrDefaultAsync(u => u.NormalizedEmailAddress == email || u.NormalizedUserName == email);

            if (user == null)
            {
                user = await CreateCustomerAsync(account);
            }
            else
            {
                // Gig Guide does not check email addresses, so whoever made this account may not own the address.
                // Its password shows that both accounts belong to the same person.
                if (string.IsNullOrEmpty(input.Password))
                    return new GoogleSignInDto { NeedsPassword = true, EmailAddress = account.EmailAddress };

                var signIn = await _logInManager.LoginAsync(user.UserName, input.Password);
                if (!signIn.IsSuccess)
                    throw new UserFriendlyException("This password is not right. Use the password of your Gig Guide account.");
            }

            await _loginRepository.InsertAsync(new UserLogin(user.TenantId, user.Id, GoogleAuthProviderApi.Name, account.Id));
            await CurrentUnitOfWork.SaveChangesAsync();
            return ready;
        }

        private async Task<User> CreateCustomerAsync(GoogleAccount account)
        {
            var person = await _accountManager.CreatePersonAsync(
                new AccountInput
                {
                    FirstName = account.FirstName,
                    LastName = account.LastName,
                    EmailAddress = account.EmailAddress,
                    // Nobody knows it. "Forgot your password" gives them one of their own.
                    Password = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)) + "aA1!"
                },
                changePasswordAtFirstLogin: false);
            await CurrentUnitOfWork.SaveChangesAsync();
            return person.User;
        }
    }
}
