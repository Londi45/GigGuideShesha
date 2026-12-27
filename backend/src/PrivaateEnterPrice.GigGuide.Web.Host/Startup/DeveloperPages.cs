using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Hosting;
using System.Net;

namespace PrivaateEnterPrice.GigGuide.Web.Host.Startup
{
    public static class DeveloperPages
    {
        /// <summary>
        /// The error log, Swagger, the job dashboard, GraphQL and live messages show how the app works inside, and the
        /// error log even what other people sent. They only open on the developer's own computer. Online there is only /api.
        /// </summary>
        public static IApplicationBuilder CloseDeveloperPages(this IApplicationBuilder app, IWebHostEnvironment environment) =>
            app.Use(async (context, next) =>
            {
                var isDeveloper = environment.IsDevelopment()
                    && context.Connection.RemoteIpAddress is { } address
                    && IPAddress.IsLoopback(address);

                if (isDeveloper || context.Request.Path.StartsWithSegments("/api"))
                    await next();
                else
                    context.Response.StatusCode = StatusCodes.Status404NotFound;
            });
    }
}
