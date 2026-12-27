using System.Collections.Generic;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Demo.Dtos
{
    public class DemoLoginsDto
    {
        /// <summary>The same for all of them. New each time and stored nowhere, so it is shown only once.</summary>
        public string Password { get; set; } = "";

        public List<DemoLoginDto> Logins { get; set; } = [];
    }

    public class DemoLoginDto
    {
        public string Role { get; set; } = "";
        public string EmailAddress { get; set; } = "";

        /// <summary>What there is to see with this login.</summary>
        public string Shows { get; set; } = "";
    }
}
