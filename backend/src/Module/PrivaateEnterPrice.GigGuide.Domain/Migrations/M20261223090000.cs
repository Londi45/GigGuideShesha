using FluentMigrator;
using Shesha.FluentMigrator;

namespace PrivaateEnterPrice.GigGuide.Domain.Migrations
{
    /// <summary>
    /// Gives club and event fields their proper types (times, pick-lists, uploaded pictures) and adds the door history.
    /// The old text columns stay in the database, unused, so text that matches no option is not lost.
    /// </summary>
    [Migration(20261223090000)]
    public class M20261223090000 : OneWayMigration
    {
        public override void Up()
        {
            // Shesha keeps a TimeSpan as ticks
            Alter.Table("GigGuide_Clubs")
                .AddColumn("OpeningTimeTicks").AsInt64().Nullable()
                .AddColumn("ClosingTimeTicks").AsInt64().Nullable()
                .AddColumn("DressCodeLkp").AsInt64().Nullable()
                .AddColumn("ProvinceLkp").AsInt64().Nullable()
                .AddColumn("LogoId").AsGuid().Nullable()
                .AddColumn("CoverImageId").AsGuid().Nullable();

            Alter.Table("GigGuide_Events")
                .AddColumn("GenreLkp").AsInt64().Nullable()
                .AddColumn("DressCodeLkp").AsInt64().Nullable()
                .AddColumn("AgeRestrictionLkp").AsInt64().Nullable()
                .AddColumn("ImageId").AsGuid().Nullable();

            // 1 = Percentage, 2 = Amount in rand
            Alter.Table("GigGuide_Discounts")
                .AddColumn("ValueTypeLkp").AsInt64().Nullable();

            AddPictureKey("GigGuide_Clubs", "LogoId");
            AddPictureKey("GigGuide_Clubs", "CoverImageId");
            AddPictureKey("GigGuide_Events", "ImageId");

            Create.Table("GigGuide_DoorEntries")
                .WithIdAsGuid()
                .WithFullAuditColumns()
                .WithForeignKeyColumn("EventId", "GigGuide_Events").NotNullable()

                // 1 = Check-in, 2 = Check-out
                .WithColumn("ActionLkp").AsInt64().NotNullable()

                // Shesha's Gender list: 1 = Male, 2 = Female
                .WithColumn("GenderLkp").AsInt32().NotNullable()
                .WithColumn("EntryTime").AsDateTime().NotNullable()
                .WithForeignKeyColumn("RecordedById", "Core_Persons").Nullable();

            CopyOldText();
        }

        private void AddPictureKey(string table, string column)
        {
            Create.ForeignKey($"FK_{table}_{column}")
                .FromTable(table).ForeignColumn(column)
                .ToTable("stored_files").InSchema("frwk").PrimaryColumn("id");
            Create.Index($"IX_{table}_{column}").OnTable(table).OnColumn(column);
        }

        private void CopyOldText()
        {
            // Understands 18:00, 18h00 and 6pm. Anything else stays empty.
            foreach (var name in new[] { "Opening", "Closing" })
                IfDatabase("SqlServer").Execute.Sql($@"
                    UPDATE ""GigGuide_Clubs""
                    SET ""{name}TimeTicks"" =
                        CAST(DATEDIFF(SECOND, '00:00', TRY_CONVERT(time, REPLACE(LOWER(""{name}Hours""), 'h', ':'))) AS bigint) * 10000000
                    WHERE LTRIM(""{name}Hours"") <> ''");

            foreach (var table in new[] { "GigGuide_Clubs", "GigGuide_Events" })
                Execute.Sql($@"
                    UPDATE ""{table}"" SET ""DressCodeLkp"" = CASE REPLACE(REPLACE(REPLACE(LOWER(""DressCode""), ' ', ''), '-', ''), '+', '')
                        WHEN 'casual' THEN 1
                        WHEN 'smartcasual' THEN 2
                        WHEN 'formal' THEN 3
                        WHEN 'themed' THEN 4
                        WHEN 'allwhite' THEN 5
                        WHEN 'white' THEN 5
                    END");

            Execute.Sql(@"
                    UPDATE ""GigGuide_Events""
                    SET ""GenreLkp"" = CASE REPLACE(REPLACE(REPLACE(LOWER(""Genre""), ' ', ''), '-', ''), '+', '')
                        WHEN 'amapiano' THEN 1
                        WHEN 'house' THEN 2
                        WHEN 'deephouse' THEN 2
                        WHEN 'gqom' THEN 3
                        WHEN 'hiphop' THEN 4
                        WHEN 'r&b' THEN 5
                        WHEN 'rnb' THEN 5
                        WHEN 'afrobeats' THEN 6
                        WHEN 'afrobeat' THEN 6
                        WHEN 'kwaito' THEN 7
                        WHEN 'jazz' THEN 8
                        WHEN 'gospel' THEN 9
                        WHEN 'rock' THEN 10
                        WHEN 'pop' THEN 11
                        WHEN 'electronic' THEN 12
                        WHEN 'edm' THEN 12
                        WHEN 'techno' THEN 12
                        WHEN 'reggae' THEN 13
                        WHEN 'dancehall' THEN 13
                        WHEN 'mixed' THEN 14
                    END,
                        ""AgeRestrictionLkp"" = CASE REPLACE(REPLACE(REPLACE(LOWER(""AgeRestriction""), ' ', ''), '-', ''), '+', '')
                        WHEN 'allages' THEN 1
                        WHEN 'all' THEN 1
                        WHEN 'none' THEN 1
                        WHEN '16' THEN 2
                        WHEN 'over16' THEN 2
                        WHEN '18' THEN 3
                        WHEN 'over18' THEN 3
                        WHEN '21' THEN 4
                        WHEN 'over21' THEN 4
                    END");
        }
    }
}
