using ElmahCore;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Options;
using System;
using System.Collections.Specialized;
using System.Linq;

namespace PrivaateEnterPrice.GigGuide.Web.Host.Startup
{
    /// <summary>The error log without what somebody could sign in with.</summary>
    public class SafeErrorLog : XmlFileErrorLog
    {
        private static readonly string[] Secrets = ["authorization", "cookie", "password", "token", "credential", "api-key"];

        public SafeErrorLog(IOptions<ElmahOptions> options, IHostingEnvironment environment) : base(options, environment) { }

        public override string Log(Error error)
        {
            Hide(error);
            return base.Log(error);
        }

        public override void Log(Guid id, Error error)
        {
            Hide(error);
            base.Log(id, error);
        }

        private static void Hide(Error error)
        {
            error.Body = null;
            foreach (var values in new[] { error.ServerVariables, error.Form, error.Cookies, error.QueryString })
                Hide(values);
        }

        private static void Hide(NameValueCollection? values)
        {
            foreach (var name in values?.AllKeys ?? [])
                if (name != null && Secrets.Any(secret => name.Contains(secret, StringComparison.OrdinalIgnoreCase)))
                    values![name] = "hidden";
        }
    }
}
