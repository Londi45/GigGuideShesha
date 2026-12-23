using FluentMigrator;
using Shesha.FluentMigrator;

namespace PrivaateEnterPrice.GigGuide.Domain.Migrations
{
    /// <summary>
    /// Adds the artists of an event, the last time people can get in, and entry types that count only for part of the night.
    /// </summary>
    [Migration(20261223150000)]
    public class M20261223150000 : OneWayMigration
    {
        public override void Up()
        {
            // Shesha keeps a TimeSpan as ticks
            Alter.Table("GigGuide_Events")
                .AddColumn("LastEntryTimeTicks").AsInt64().Nullable();

            Alter.Table("GigGuide_EntryTypes")
                .AddColumn("FromTimeTicks").AsInt64().Nullable()
                .AddColumn("UntilTimeTicks").AsInt64().Nullable();

            Create.Table("GigGuide_Artists")
                .WithIdAsGuid()
                .WithFullAuditColumns()
                .WithForeignKeyColumn("EventId", "GigGuide_Events").NotNullable()
                .WithColumn("Name").AsString(200).NotNullable()
                .WithColumn("SetTimeTicks").AsInt64().Nullable()
                .WithColumn("IsHeadliner").AsBoolean().NotNullable().WithDefaultValue(false)
                .WithColumn("Link").AsString(500).Nullable();
        }
    }
}
