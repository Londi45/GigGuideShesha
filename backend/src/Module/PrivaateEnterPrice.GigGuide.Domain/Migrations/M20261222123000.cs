using FluentMigrator;
using Shesha.FluentMigrator;

namespace PrivaateEnterPrice.GigGuide.Domain.Migrations
{
    [Migration(20261222123000)]
    public class M20261222123000 : OneWayMigration
    {
        public override void Up()
        {
            Create.Table("GigGuide_ClubMembers")
                .WithIdAsGuid()
                .WithFullAuditColumns()
                .WithForeignKeyColumn("PersonId", "Core_Persons").NotNullable()
                .WithForeignKeyColumn("ClubId", "GigGuide_Clubs").NotNullable()

                // 1 = Owner, 2 = Staff
                .WithColumn("RoleLkp").AsInt64().NotNullable();

            Create.Table("GigGuide_StaffAssignments")
                .WithIdAsGuid()
                .WithFullAuditColumns()
                .WithForeignKeyColumn("EventId", "GigGuide_Events").NotNullable()
                .WithForeignKeyColumn("PersonId", "Core_Persons").NotNullable();
        }
    }
}
