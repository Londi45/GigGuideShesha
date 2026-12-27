using Abp.Dependency;
using FluentValidation;
using PrivaateEnterPrice.GigGuide.Domain.Validation;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// Runs on every create/update through Shesha's generated CRUD endpoints.
    /// </summary>
    public class ArtistValidator : AbstractValidator<Artist>, ITransientDependency
    {
        public ArtistValidator()
        {
            RuleFor(x => x.SetTime)
                .Must((artist, time) => EventHours.Covers(artist.Event, time.Value))
                .When(x => x.SetTime.HasValue)
                .WithMessage("The set time must be between the start and the end of the event.");

            RuleFor(x => x.Link).MustBeWebAddress("artist's link");

            RuleFor(x => x.PhotoX).InclusiveBetween(0, 1);
            RuleFor(x => x.PhotoY).InclusiveBetween(0, 1);
            RuleFor(x => x.PhotoZoom).InclusiveBetween(0.3m, 4);
        }
    }
}
