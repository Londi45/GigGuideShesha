using Abp.Dependency;
using FluentValidation;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using PrivaateEnterPrice.GigGuide.Domain.Validation;
using Shesha.NHibernate;
using System;
using System.Linq;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// Runs on every create/update through Shesha's generated CRUD endpoints.
    /// Single-field limits (required, lengths, ranges) are attributes on <see cref="Event"/>.
    /// </summary>
    public class EventValidator : AbstractValidator<Event>, ITransientDependency
    {
        public EventValidator(ISessionProvider sessionProvider)
        {
            RuleFor(x => x.EndDateTime)
                .GreaterThan(x => x.StartDateTime)
                .When(x => x.StartDateTime.HasValue && x.EndDateTime.HasValue)
                .WithMessage("The end date must be after the start date.");

            RuleFor(x => x.LastEntryTime)
                .Must((entity, time) => EventHours.Covers(entity, time.Value))
                .When(x => x.LastEntryTime.HasValue && x.EndDateTime > x.StartDateTime)
                .WithMessage("The last entry must be between the start and the end of the event.");

            RuleFor(x => x)
                .Must(x => x.MaleRatio + x.FemaleRatio == 100)
                .When(x => x.MaleRatio.HasValue && x.FemaleRatio.HasValue)
                .WithMessage("The male and female ratios must add up to 100.");

            RuleFor(x => x.ImageUrl).MustBeWebAddress("picture link");

            RuleFor(x => x).Custom((entity, context) =>
            {
                var id = entity.Id;
                var stored = id == Guid.Empty
                    ? null
                    : sessionProvider.QueryStored(session => session.Query<Event>()
                        .Where(e => e.Id == id)
                        .Select(e => new { e.Status })
                        .FirstOrDefault());

                if (stored == null)
                {
                    // A new event: no status means Draft.
                    entity.Status ??= RefListEventStatus.Draft;
                    if (entity.Status != RefListEventStatus.Draft)
                        context.AddFailure("A new event must start as Draft.");
                    return;
                }

                if (entity.Status == null)
                {
                    context.AddFailure("The event status is required.");
                    return;
                }

                // The status only changes through EventStatusAppService, which applies EventStatusRules.
                if (entity.Status != (stored.Status ?? RefListEventStatus.Draft))
                    context.AddFailure("Use Publish, Cancel or Complete to change the event status.");
            });
        }
    }
}
