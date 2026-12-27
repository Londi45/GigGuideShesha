using Abp.Dependency;
using Abp.Domain.Uow;
using Abp.Runtime.Session;
using Abp.UI;
using Abp.Web.Models;
using Castle.Core.Logging;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using NHibernate.Linq;
using PrivaateEnterPrice.GigGuide.Application.Services.Pictures;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha.NHibernate;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Common.Authorization
{
    /// <summary>
    /// Shesha comes with hundreds of endpoints, and most of them are open to anybody with a login: all users, the SMS
    /// settings, scheduled jobs and so on. Here everything is for administrators only, except what is listed in this class.
    /// Gig Guide's own records and services are on the list, because they have their own rules (see ClubChangeGuard).
    /// </summary>
    public class AdminOnlyEndpointsFilter : IAsyncActionFilter, ITransientDependency
    {
        /// <summary>For everybody, also without a login. A line that ends with a slash opens everything below it.</summary>
        private static readonly string[] Open =
        [
            "GET /",
            "GET /api/TokenAuth/GetExternalAuthenticationProviders",
            "POST /api/TokenAuth/Authenticate",
            "POST /api/TokenAuth/ExternalAuthenticate",
            "POST /api/TokenAuth/SignOff",
            "GET /api/services/app/Session/GetCurrentLoginInfo",
            // Only says whether somebody may see a form
            "POST /api/services/Shesha/FormConfiguration/CheckPermissions",
            "* /api/services/GigGuide/",
            "* /api/dynamic/PrivaateEnterPrice.GigGuide/",
        ];

        private const string ReadSetting = "/api/services/app/Settings/GetValue";
        private const string Upload = "/api/StoredFile/Upload";
        private const string Download = "/api/StoredFile/Download";

        /// <summary>What Shesha's front end asks before it shows any page.</summary>
        private static readonly string[] OpenSettings =
            ["Shesha.ThemeSettings", "Shesha.MainMenuSettings", "Shesha.DefaultUrl", "Shesha.Security"];

        private static readonly string[] WithPictures = [nameof(Club), nameof(Event), nameof(Artist)];

        /// <summary>Filled in by the container.</summary>
        public ILogger Logger { get; set; } = NullLogger.Instance;

        private readonly IGigGuideAccess _access;
        private readonly IAbpSession _abpSession;
        private readonly IUnitOfWorkManager _unitOfWorkManager;
        private readonly ISessionProvider _sessionProvider;

        public AdminOnlyEndpointsFilter(
            IGigGuideAccess access, IAbpSession abpSession, IUnitOfWorkManager unitOfWorkManager, ISessionProvider sessionProvider)
        {
            _access = access;
            _abpSession = abpSession;
            _unitOfWorkManager = unitOfWorkManager;
            _sessionProvider = sessionProvider;
        }

        public async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            var request = context.HttpContext.Request;
            if (IsOpen(request) || await IsAllowedAsync(request))
                await next();
            else
                context.Result = Refuse(request);
        }

        /// <summary>An answer and not an exception: a closed door is nothing unusual, and the debugger would stop here.</summary>
        private ObjectResult Refuse(HttpRequest request)
        {
            var isSignedIn = _abpSession.UserId != null;
            Logger.Warn($"Refused {request.Method} {request.Path} for {(isSignedIn ? $"user {_abpSession.UserId}" : "somebody who is not signed in")}");

            var message = isSignedIn ? "Only an administrator can do this." : "Sign in first.";
            return new ObjectResult(new AjaxResponse(new ErrorInfo(message), unAuthorizedRequest: true))
            {
                StatusCode = isSignedIn ? StatusCodes.Status403Forbidden : StatusCodes.Status401Unauthorized
            };
        }

        private static bool IsOpen(HttpRequest request)
        {
            var path = request.Path.Value ?? "/";
            if (HttpMethods.IsGet(request.Method) && IsSame(path, ReadSetting))
                return OpenSettings.Any(name => IsSame(name, request.Query["name"].ToString()));

            return Open.Any(line =>
            {
                var (method, address) = (line[..line.IndexOf(' ')], line[(line.IndexOf(' ') + 1)..]);
                return (method == "*" || IsSame(method, request.Method))
                    && (address.Length > 1 && address.EndsWith('/')
                        ? path.StartsWith(address, StringComparison.OrdinalIgnoreCase)
                        : IsSame(path, address));
            });
        }

        private async Task<bool> IsAllowedAsync(HttpRequest request)
        {
            using var unitOfWork = _unitOfWorkManager.Begin();
            var isAllowed = _access.HasFullAccess
                || (_access.ClubId is { } clubId
                    && ((HttpMethods.IsPost(request.Method) && IsSame(request.Path, Upload) && await IsPictureAsync(request))
                        || (HttpMethods.IsGet(request.Method) && IsSame(request.Path, Download) && IsFileOf(clubId, request.Query["id"]))));
            await unitOfWork.CompleteAsync();
            return isAllowed;
        }

        /// <summary>Clubs only upload pictures. Whose club or event it is, is checked in ClubChangeGuard.</summary>
        private static async Task<bool> IsPictureAsync(HttpRequest request)
        {
            if (!request.HasFormContentType)
                return false;

            var form = await request.ReadFormAsync();
            if (form.Files.Count != 1 || !WithPictures.Contains(form["ownerType.name"].ToString()))
                return false;

            await using var content = form.Files[0].OpenReadStream();
            if (!await PictureFormat.IsPictureAsync(form.Files[0].FileName, form.Files[0].Length, content))
                throw new UserFriendlyException($"Use a JPG, PNG or WebP picture of at most {PictureFormat.MostBytes / 1024 / 1024} MB.");
            return true;
        }

        private bool IsFileOf(Guid clubId, string? fileId) =>
            Guid.TryParse(fileId, out var id) && _sessionProvider.QueryStored(session =>
                session.Query<Club>().Any(c => c.Id == clubId && (c.Logo.Id == id || c.CoverImage.Id == id))
                || session.Query<Event>().Any(e => e.Club.Id == clubId && e.Image.Id == id)
                || session.Query<Artist>().Any(a => a.Event.Club.Id == clubId && a.Photo.Id == id));

        private static bool IsSame(string? one, string? other) => string.Equals(one, other, StringComparison.OrdinalIgnoreCase);
    }
}
