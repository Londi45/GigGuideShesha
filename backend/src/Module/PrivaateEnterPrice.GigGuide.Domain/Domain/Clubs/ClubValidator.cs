using Abp.Dependency;
using FluentValidation;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Common;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// Runs on every create/update through Shesha's generated CRUD endpoints.
    /// </summary>
    public class ClubValidator : AbstractValidator<Club>, ITransientDependency
    {
        public ClubValidator()
        {
            RuleFor(x => x.Email)
                .EmailAddress()
                .When(x => !string.IsNullOrWhiteSpace(x.Email))
                .WithMessage("Enter a valid email address, like info@club.co.za.");

            RuleFor(x => x.Phone)
                .Matches(@"^\+?[0-9 ()-]{9,20}$")
                .When(x => !string.IsNullOrWhiteSpace(x.Phone))
                .WithMessage("Enter a valid phone number, like 011 123 4567 or +27 11 123 4567.");

            RuleFor(x => x.Capacity)
                .GreaterThan(0)
                .WithMessage("The capacity must be at least 1.");

            RuleFor(x => x.Website).MustBeWebAddress("website");
            RuleFor(x => x.LogoUrl).MustBeWebAddress("logo link");
            RuleFor(x => x.CoverImageUrl).MustBeWebAddress("cover picture link");
            RuleFor(x => x.FacebookLink).MustBeWebAddress("Facebook link");
            RuleFor(x => x.InstagramLink).MustBeWebAddress("Instagram link");
            RuleFor(x => x.TwitterLink).MustBeWebAddress("Twitter link");
            RuleFor(x => x.TiktokLink).MustBeWebAddress("TikTok link");

            // "Clubs near me" needs both halves of the map position.
            RuleFor(x => x.Address)
                .Must(a => a.Latitude.HasValue == a.Longitude.HasValue)
                .When(x => x.Address != null)
                .WithMessage("Enter both the latitude and the longitude, or leave both empty.");
        }
    }
}
