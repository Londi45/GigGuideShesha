using Abp.Dependency;
using FluentValidation;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Common;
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
                        .Select(e => new { e.Status, e.LiveMaleCount, e.LiveFemaleCount })
                        .FirstOrDefault());

                // The live counts only change through DoorAppService, which also keeps the history.
                if (entity.LiveMaleCount != (stored?.LiveMaleCount ?? 0) || entity.LiveFemaleCount != (stored?.LiveFemaleCount ?? 0))
                    context.AddFailure("Use check-in and check-out to change the live counts.");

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
