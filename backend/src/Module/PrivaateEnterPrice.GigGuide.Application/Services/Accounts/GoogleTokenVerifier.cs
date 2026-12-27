using Abp.Dependency;
using Abp.UI;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Protocols;
using Microsoft.IdentityModel.Protocols.OpenIdConnect;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>Somebody's Google account, after Google's signature on it has been checked.</summary>
    public record GoogleAccount(string Id, string EmailAddress, string FirstName, string LastName);

    /// <summary>
    /// Checks that a sign-in really comes from Google, was meant for Gig Guide and has not expired. It uses Google's
    /// public keys, which are kept and refreshed by the ConfigurationManager, so there is one for the whole app.
    /// </summary>
    public class GoogleTokenVerifier : ISingletonDependency
    {
        private static readonly string[] Issuers = ["https://accounts.google.com", "accounts.google.com"];

        private readonly IConfiguration _configuration;
        private readonly ConfigurationManager<OpenIdConnectConfiguration> _google = new(
            "https://accounts.google.com/.well-known/openid-configuration",
            new OpenIdConnectConfigurationRetriever());

        public GoogleTokenVerifier(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public async Task<GoogleAccount> VerifyAsync(string credential)
        {
            var clientId = _configuration["Authentication:Google:ClientId"];
            if (string.IsNullOrWhiteSpace(clientId))
                throw new UserFriendlyException("Signing in with Google is not switched on.");

            OpenIdConnectConfiguration google;
            try
            {
                google = await _google.GetConfigurationAsync(CancellationToken.None);
            }
            catch (InvalidOperationException error)
            {
                throw new UserFriendlyException("We could not reach Google. Try again, or sign in with your password.", error);
            }

            var result = await new JsonWebTokenHandler().ValidateTokenAsync(credential, new TokenValidationParameters
            {
                ValidIssuers = Issuers,
                ValidAudience = clientId,
                IssuerSigningKeys = google.SigningKeys,
                ValidAlgorithms = [SecurityAlgorithms.RsaSha256]
            });
            if (!result.IsValid)
            {
                // Google changes its keys now and then
                if (result.Exception is SecurityTokenSignatureKeyNotFoundException)
                    _google.RequestRefresh();
                throw new UserFriendlyException("Google did not confirm this sign-in. Try again.");
            }

            string? Claim(string name) => result.Claims.TryGetValue(name, out var value) ? value?.ToString() : null;

            var id = Claim("sub");
            var email = Claim("email");
            // Without this, somebody could use an address that is not theirs
            if (string.IsNullOrEmpty(id) || string.IsNullOrEmpty(email)
                || !string.Equals(Claim("email_verified"), "true", StringComparison.OrdinalIgnoreCase))
                throw new UserFriendlyException("Google has not confirmed the email address of this account yet.");

            var firstName = Claim("given_name") ?? Claim("name") ?? email.Split('@')[0];
            // Not everybody has a last name at Google, but a login needs one
            return new GoogleAccount(id, email, Shorten(firstName), Shorten(Claim("family_name") ?? "Guest"));
        }

        private static string Shorten(string name) => name.Length <= 50 ? name : name[..50];
    }
}
