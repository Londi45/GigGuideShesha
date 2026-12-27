using Abp.Dependency;
using Abp.Runtime.Caching;
using System;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts
{
    /// <summary>
    /// Remembers for a minute which sign-ins are still good, so that not every request has to ask the database.
    /// Forget somebody after changing their password or switching their account off, and it counts at once.
    /// </summary>
    public class SignInCache : ITransientDependency
    {
        private static readonly TimeSpan Remember = TimeSpan.FromMinutes(1);
        private readonly ICache _stamps;

        public SignInCache(ICacheManager cacheManager)
        {
            _stamps = cacheManager.GetCache(nameof(SignInCache));
        }

        public async Task<bool> IsKnownAsync(long userId, string stamp) =>
            await _stamps.GetOrDefaultAsync(userId.ToString()) as string == stamp;

        public Task RememberAsync(long userId, string stamp) =>
            _stamps.SetAsync(userId.ToString(), stamp, absoluteExpireTime: DateTimeOffset.UtcNow.Add(Remember));

        public Task ForgetAsync(long userId) => _stamps.RemoveAsync(userId.ToString());
    }
}
