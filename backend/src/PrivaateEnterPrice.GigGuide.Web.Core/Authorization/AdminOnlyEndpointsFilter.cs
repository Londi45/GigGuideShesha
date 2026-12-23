using Abp.Authorization;
using Abp.Dependency;
using Abp.Domain.Uow;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Filters;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Common.Authorization
{
    /// <summary>
    /// Shesha lets any signed-in user change its own records (roles, modules and so on) and the forms. Here only
    /// administrators may. Reading stays open, because every page needs it. Gig Guide's own records have their own rules,
    /// see ClubChangeGuard.
    /// </summary>
    public class AdminOnlyEndpointsFilter : IAsyncActionFilter, ITransientDependency
    {
        private const string GigGuideModule = "PrivaateEnterPrice.GigGuide";

        // Shesha records that owners and staff do change, checked in PeopleChangeGuard and ClubChangeGuard
        private static readonly string[] CheckedElsewhere = ["Person", "Address"];

        private readonly IGigGuideAccess _access;
        private readonly IUnitOfWorkManager _unitOfWorkManager;

        public AdminOnlyEndpointsFilter(IGigGuideAccess access, IUnitOfWorkManager unitOfWorkManager)
        {
            _access = access;
            _unitOfWorkManager = unitOfWorkManager;
        }

        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            if (IsAdminOnly(context.HttpContext.Request) && !await HasFullAccessAsync())
                throw new AbpAuthorizationException("Only an administrator can change this.");

            await next();
        }

        private static bool IsAdminOnly(HttpRequest request)
        {
            if (HttpMethods.IsGet(request.Method) || HttpMethods.IsHead(request.Method) || HttpMethods.IsOptions(request.Method))
                return false;

            var path = (request.Path.Value ?? "").Split('/', StringSplitOptions.RemoveEmptyEntries);
            bool Is(int index, string value) => path.Length > index && path[index].Equals(value, StringComparison.OrdinalIgnoreCase);

            // api/dynamic/{module}/{entity}/Crud/{action}
            if (Is(0, "api") && Is(1, "dynamic"))
                return !Is(2, GigGuideModule) && !CheckedElsewhere.Any(entity => Is(3, entity));

            // api/services/app/ConfigurationStudio/{action}
            return Is(0, "api") && Is(1, "services") && Is(3, "ConfigurationStudio");
        }

        private async Task<bool> HasFullAccessAsync()
        {
            using var unitOfWork = _unitOfWorkManager.Begin();
            var hasFullAccess = _access.HasFullAccess;
            await unitOfWork.CompleteAsync();
            return hasFullAccess;
        }
    }
}
