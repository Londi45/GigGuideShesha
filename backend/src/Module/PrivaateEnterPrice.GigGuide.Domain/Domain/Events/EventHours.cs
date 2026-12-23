using System;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// A time without a date means a moment during the event: at an event from 20:00 to 04:00, 01:00 is five hours in.
    /// </summary>
    public static class EventHours
    {
        private static readonly TimeSpan Day = TimeSpan.FromDays(1);

        /// <summary>How long after the start of the event this time comes.</summary>
        public static TimeSpan SinceStart(DateTime start, TimeSpan time)
        {
            var difference = time - start.TimeOfDay;
            return difference < TimeSpan.Zero ? difference + Day : difference;
        }

        /// <summary>True as well when the event has no start or end yet, because those have their own checks.</summary>
        public static bool Covers(Event entity, TimeSpan time) =>
            entity?.StartDateTime is not { } start
            || entity.EndDateTime is not { } end
            || SinceStart(start, time) <= end - start;
    }
}
