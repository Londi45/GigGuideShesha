namespace PrivaateEnterPrice.GigGuide.Application.Services.Demo.Dtos
{
    public class DemoStateDto
    {
        /// <summary>DemoData:IsEnabled in appsettings.json. Switch it off before real people use the site.</summary>
        public bool IsEnabled { get; set; }

        /// <summary>In the database now.</summary>
        public int Clubs { get; set; }

        /// <summary>When all of them are added.</summary>
        public int AllClubs { get; set; }
    }
}
