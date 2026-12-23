using FluentMigrator;
using Shesha.FluentMigrator;

namespace PrivaateEnterPrice.GigGuide.Domain.Migrations
{
    /// <summary>
    /// Adds what a customer keeps: the clubs they follow and the events they are going to.
    /// </summary>
    [Migration(20261223170000)]
    public class M20261223170000 : OneWayMigration
    {
        public override void Up()
        {
            Create.Table("GigGuide_FavouriteClubs")
                .WithIdAsGuid()
                .WithCreationAuditColumns()
                .WithForeignKeyColumn("PersonId", "Core_Persons").NotNullable()
                .WithForeignKeyColumn("ClubId", "GigGuide_Clubs").NotNullable();

            Create.Table("GigGuide_PlannedGigs")
                .WithIdAsGuid()
                .WithCreationAuditColumns()
                .WithForeignKeyColumn("PersonId", "Core_Persons").NotNullable()
                .WithForeignKeyColumn("EventId", "GigGuide_Events").NotNullable();

            // Following a club twice means nothing, also when somebody taps twice
            Create.Index("UX_GigGuide_FavouriteClubs_PersonId_ClubId").OnTable("GigGuide_FavouriteClubs")
                .OnColumn("PersonId").Ascending()
                .OnColumn("ClubId").Ascending()
                .WithOptions().Unique();

            Create.Index("UX_GigGuide_PlannedGigs_PersonId_EventId").OnTable("GigGuide_PlannedGigs")
                .OnColumn("PersonId").Ascending()
                .OnColumn("EventId").Ascending()
                .WithOptions().Unique();
        }
    }
}
