using Microsoft.AspNetCore;
using Microsoft.AspNetCore.Hosting;

namespace PrivaateEnterPrice.GigGuide.Web.Host.Startup
{
    public class Program
    {
        public static void Main(string[] args)
        {
            BuildWebHost(args).Run();
        }

        public static IWebHost BuildWebHost(string[] args)
        {
            return WebHost.CreateDefaultBuilder(args)
                // Only shown in the browser on a developer's computer. Elsewhere they are in the log.
                .CaptureStartupErrors(false)
                .UseStartup<Startup>()
                .Build();
        }
    }
}
