using Abp.Domain.Repositories;
using Abp.Authorization.Users;
using Abp.UI;
using NHibernate.Linq;
using Shesha.Authentication.External;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>
    /// Lets Shesha's own TokenAuth/ExternalAuthenticate sign somebody in with Google. Only accounts that
    /// <see cref="GoogleSignInAppService"/> has connected: Shesha would otherwise create a login without a person.
    /// </summary>
    public class GoogleAuthProviderApi : ExternalAuthProviderApiBase
    {
        public const string Name = "Google";

        private readonly GoogleTokenVerifier _verifier;
        private readonly IRepository<UserLogin, long> _loginRepository;

        public GoogleAuthProviderApi(GoogleTokenVerifier verifier, IRepository<UserLogin, long> loginRepository)
        {
            _verifier = verifier;
            _loginRepository = loginRepository;
        }

        public override async Task<ExternalAuthUserInfo> GetUserInfoAsync(string accessCode)
        {
            var account = await _verifier.VerifyAsync(accessCode);
            if (!await _loginRepository.GetAll().AnyAsync(l => l.LoginProvider == Name && l.ProviderKey == account.Id))
                throw new UserFriendlyException("This Google account is not connected to Gig Guide yet.");

            return new ExternalAuthUserInfo
            {
                Provider = Name,
                ProviderKey = account.Id,
                Name = account.FirstName,
                Surname = account.LastName,
                EmailAddress = account.EmailAddress
            };
        }
    }
}
