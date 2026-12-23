using FluentMigrator;
using Shesha.FluentMigrator;

namespace PrivaateEnterPrice.GigGuide.Domain.Migrations
{
    [Migration(20261222110000)]
    public class M20261222110000 : OneWayMigration
    {
        public override void Up()
        {
            Create.Table("GigGuide_Events")
                .WithIdAsGuid()
                .WithFullAuditColumns()

                // Basic info
                .WithColumn("Name").AsString(255).NotNullable()
                .WithColumn("Description").AsString(2000).Nullable()
                .WithColumn("StartDateTime").AsDateTime().NotNullable()
                .WithColumn("EndDateTime").AsDateTime().NotNullable()
                .WithColumn("Genre").AsString(100).Nullable()
                .WithColumn("DressCode").AsString(200).Nullable()
                .WithColumn("AgeRestriction").AsString(50).Nullable()
                .WithColumn("ImageUrl").AsString(500).Nullable()

                // Status (1 = Draft)
                .WithColumn("StatusLkp").AsInt64().NotNullable().WithDefaultValue(1)

                // Capacity and gender ratio
                .WithColumn("Capacity").AsInt32().NotNullable()
                .WithColumn("MaleRatio").AsInt32().NotNullable().WithDefaultValue(50)
                .WithColumn("FemaleRatio").AsInt32().NotNullable().WithDefaultValue(50)

                // Live attendance
                .WithColumn("LiveMaleCount").AsInt32().NotNullable().WithDefaultValue(0)
                .WithColumn("LiveFemaleCount").AsInt32().NotNullable().WithDefaultValue(0)

                // Relationships
                .WithForeignKeyColumn("ClubId", "GigGuide_Clubs").NotNullable();

            Create.Table("GigGuide_EntryTypes")
                .WithIdAsGuid()
                .WithFullAuditColumns()
                .WithColumn("Name").AsString(255).NotNullable()
                .WithColumn("Price").AsDecimal(10, 2).NotNullable()
                .WithColumn("Description").AsString(2000).Nullable()
                .WithColumn("AvailableQuantity").AsInt32().NotNullable().WithDefaultValue(0)
                .WithForeignKeyColumn("EventId", "GigGuide_Events").NotNullable();

            Create.Table("GigGuide_Discounts")
                .WithIdAsGuid()
                .WithFullAuditColumns()
                .WithColumn("DiscountType").AsString(100).NotNullable()
                .WithColumn("DiscountValue").AsDecimal(10, 2).NotNullable()
                .WithColumn("Description").AsString(2000).Nullable()
                .WithColumn("ValidFrom").AsDateTime().Nullable()
                .WithColumn("ValidUntil").AsDateTime().Nullable()
                .WithForeignKeyColumn("EventId", "GigGuide_Events").NotNullable();
        }
    }
}
