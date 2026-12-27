namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos
{
    public class GoogleSignInDto
    {
        /// <summary>Goes to TokenAuth/ExternalAuthenticate together with the credential. Empty while a password is needed.</summary>
        public string? ProviderKey { get; set; }

        /// <summary>There is an account with this email address. Its password is needed once.</summary>
        public bool NeedsPassword { get; set; }

        public string? EmailAddress { get; set; }
    }
}
