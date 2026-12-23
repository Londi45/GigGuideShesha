using Abp.Dependency;
using FluentValidation;
using System;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// Runs on every create/update through Shesha's generated CRUD endpoints.
    /// </summary>
    public class EntryTypeValidator : AbstractValidator<EntryType>, ITransientDependency
    {
        public EntryTypeValidator()
        {
            RuleFor(x => x.FromTime)
                .Must((type, time) => EventHours.Covers(type.Event, time.Value))
                .When(x => x.FromTime.HasValue)
                .WithMessage("The entry's start time must be between the start and the end of the event.");

            RuleFor(x => x.UntilTime)
                .Must((type, time) => EventHours.Covers(type.Event, time.Value))
                .When(x => x.UntilTime.HasValue)
                .WithMessage("The entry's end time must be between the start and the end of the event.");

            RuleFor(x => x)
                .Must(IsUntilAfterFrom)
                .When(x => x.UntilTime.HasValue && x.Event?.StartDateTime != null)
                .WithMessage("The entry's end time must be after its start time.");
        }

        private static bool IsUntilAfterFrom(EntryType type)
        {
            var start = type.Event.StartDateTime.Value;
            var from = type.FromTime is { } time ? EventHours.SinceStart(start, time) : TimeSpan.Zero;
            return EventHours.SinceStart(start, type.UntilTime.Value) > from;
        }
    }
}
