using FluentValidation;
using System;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain.Common
{
    public static class WebAddressRule
    {
        /// <summary>
        /// Allows an empty value or a full http(s) address. These links are shown to customers, so other
        /// kinds (javascript: and so on) must never get in.
        /// </summary>
        public static IRuleBuilderOptions<T, string> MustBeWebAddress<T>(this IRuleBuilder<T, string> rule, string name) =>
            rule.Must(IsEmptyOrWebAddress)
                .WithMessage($"The {name} must be a full web address, starting with https://.");

        private static bool IsEmptyOrWebAddress(string value) =>
            string.IsNullOrWhiteSpace(value)
            || (Uri.TryCreate(value.Trim(), UriKind.Absolute, out var uri)
                && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps));
    }
}
