using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using System;
using System.Linq;
using System.Net;
using System.Net.Sockets;
using System.Threading.RateLimiting;

namespace PrivaateEnterPrice.GigGuide.Web.Host.Startup
{
    /// <summary>
    /// How often one internet address may ask something. Phones on the same network share an address, so the limits are
    /// wide enough for a busy club and still stop somebody who tries thousands of passwords.
    /// </summary>
    public static class RequestLimits
    {
        private static readonly string[] SignIn =
        [
            "/api/TokenAuth", "/api/services/GigGuide/SignUp", "/api/services/GigGuide/GoogleSignIn", "/api/services/GigGuide/Password",
        ];

        public static IServiceCollection AddRequestLimits(this IServiceCollection services, IConfiguration configuration)
        {
            var signIns = configuration.GetValue("RequestLimits:SignInPerMinute", 20);
            var requests = configuration.GetValue("RequestLimits:PerMinute", 1200);

            return services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                options.OnRejected = async (context, cancellation) =>
                {
                    context.HttpContext.Response.Headers.RetryAfter = "60";
                    // In the shape of Shesha's other errors, so the pages can show it
                    await context.HttpContext.Response.WriteAsJsonAsync(
                        new { success = false, error = new { message = "Too many tries. Wait a minute, then try again." } }, cancellation);
                };
                options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(context =>
                {
                    var isSignIn = HttpMethods.IsPost(context.Request.Method)
                        && SignIn.Any(path => context.Request.Path.StartsWithSegments(path));
                    return RateLimitPartition.GetSlidingWindowLimiter($"{(isSignIn ? "sign-in" : "all")} {AddressOf(context)}", _ =>
                        new SlidingWindowRateLimiterOptions
                        {
                            PermitLimit = isSignIn ? signIns : requests,
                            Window = TimeSpan.FromMinutes(1),
                            SegmentsPerWindow = 6
                        });
                });
            });
        }

        /// <summary>One home gets billions of IPv6 addresses that start the same, so only the start counts.</summary>
        private static string AddressOf(HttpContext context)
        {
            var address = context.Connection.RemoteIpAddress ?? IPAddress.None;
            if (address.IsIPv4MappedToIPv6)
                address = address.MapToIPv4();
            return address.AddressFamily == AddressFamily.InterNetworkV6
                ? Convert.ToHexString(address.GetAddressBytes().AsSpan(0, 8))
                : address.ToString();
        }
    }
}
