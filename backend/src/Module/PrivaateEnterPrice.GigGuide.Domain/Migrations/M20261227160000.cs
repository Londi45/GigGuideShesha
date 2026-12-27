using FluentMigrator;
using Shesha.FluentMigrator;

namespace PrivaateEnterPrice.GigGuide.Domain.Migrations
{
    /// <summary>
    /// Adds a photo to artists, with the part of it that the poster shows.
    /// </summary>
    [Migration(20261227160000)]
    public class M20261227160000 : OneWayMigration
    {
        public override void Up()
        {
            Alter.Table("GigGuide_Artists")
                .AddColumn("PhotoId").AsGuid().Nullable()
                .AddColumn("PhotoX").AsDecimal(9, 4).Nullable()
                .AddColumn("PhotoY").AsDecimal(9, 4).Nullable()
                .AddColumn("PhotoZoom").AsDecimal(9, 4).Nullable();

            Create.ForeignKey("FK_GigGuide_Artists_PhotoId")
                .FromTable("GigGuide_Artists").ForeignColumn("PhotoId")
                .ToTable("stored_files").InSchema("frwk").PrimaryColumn("id");
            Create.Index("IX_GigGuide_Artists_PhotoId").OnTable("GigGuide_Artists").OnColumn("PhotoId");
        }
    }
}
