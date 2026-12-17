using FluentMigrator;
using Shesha.FluentMigrator;

namespace PrivaateEnterPrice.GigGuide.Domain.Migrations
{
    [Migration(20261216120000)]
    public class M20261216120000 : OneWayMigration
    {
        public override void Up()
        {
            Create.Table("GigGuide_Clubs")
                .WithIdAsGuid()
                .WithFullAuditColumns()

                // Basic info
                .WithColumn("Name").AsString(200).NotNullable()
                .WithColumn("Description").AsString(2000).Nullable()
                .WithColumn("Email").AsString(200).Nullable()
                .WithColumn("Phone").AsString(50).Nullable()
                .WithColumn("Website").AsString(500).Nullable()
                .WithColumn("LogoUrl").AsString(500).Nullable()
                .WithColumn("CoverImageUrl").AsString(500).Nullable()

                // Venue details
                .WithColumn("OpeningHours").AsString(50).Nullable()
                .WithColumn("ClosingHours").AsString(50).Nullable()
                .WithColumn("DressCode").AsString(200).Nullable()
                .WithColumn("HasParking").AsBoolean().NotNullable().WithDefaultValue(false)
                .WithColumn("HasVipArea").AsBoolean().NotNullable().WithDefaultValue(false)
                .WithColumn("Capacity").AsInt32().Nullable()
                .WithColumn("IsActive").AsBoolean().NotNullable().WithDefaultValue(true)

                // Socials
                .WithColumn("FacebookLink").AsString(500).Nullable()
                .WithColumn("InstagramLink").AsString(500).Nullable()
                .WithColumn("TwitterLink").AsString(500).Nullable()
                .WithColumn("TiktokLink").AsString(500).Nullable()

                // Relationships
                .WithForeignKeyColumn("AddressId", "Core_Addresses").Nullable()
                .WithForeignKeyColumn("OwnerId", "Core_Persons").Nullable();
        }
    }




}
