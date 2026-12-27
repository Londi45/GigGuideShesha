using Hangfire.Dashboard;

namespace PrivaateEnterPrice.GigGuide.Hangfire
{
    /// <summary>
    /// The jobs can only be seen on the developer's own computer: DeveloperPages closes the address everywhere else.
    /// Shesha's own check reads the user name from a cookie without checking who made that cookie.
    /// </summary>
    public class HangfireAuthorizationFilter : LocalRequestsOnlyAuthorizationFilter
    {
    }
}
