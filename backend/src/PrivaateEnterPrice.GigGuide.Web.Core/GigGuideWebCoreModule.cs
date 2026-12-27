using Abp.Modules;
using Abp.Reflection.Extensions;
using Castle.MicroKernel.Registration;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using PrivaateEnterPrice.GigGuide.Application;
using PrivaateEnterPrice.GigGuide.Application.Services.Accounts;
using PrivaateEnterPrice.GigGuide.Common.Authorization;
using PrivaateEnterPrice.GigGuide.Domain;
using Shesha;
using Shesha.Authentication.External;
using Shesha.Authentication.JwtBearer;
using Shesha.Authorization;
using Shesha.Configuration;
using Shesha.Configuration.Startup;
using Shesha.Elmah;
using Shesha.Import;
using Shesha.Sms.Clickatell;
using Shesha.Web.FormsDesigner;
using System;
using System.Text;

namespace PrivaateEnterPrice.GigGuide
{
    /// <summary>
    /// ReSharper disable once InconsistentNaming
    /// </summary>
    [DependsOn(
        // Adding all the GigGuide Modules
        typeof(SheshaFrameworkModule),
        typeof(SheshaApplicationModule),
        typeof(SheshaFormsDesignerModule),
        typeof(SheshaElmahModule),
        typeof(SheshaImportModule),
        typeof(SheshaClickatellModule),
        typeof(GigGuideModule),
        typeof(GigGuideApplicationModule)
	 )]
    public class GigGuideWebCoreModule : AbpModule
    {
        private readonly IConfigurationRoot _appConfiguration;

        /// <summary>
        /// 
        /// </summary>
        /// <param name="env"></param>
        public GigGuideWebCoreModule(IWebHostEnvironment env)
        {
            _appConfiguration = env.GetAppConfiguration();
        }

        /// <summary>
        /// 
        /// </summary>
        public override void PreInitialize()
        {
            var config = Configuration.Modules.ShaNHibernate();
            
            config.UseDbms(c => c.GetDbmsType(), c => c.GetDefaultConnectionString());

            //config.UseMsSql();
            //config.UsePostgreSql();

            ConfigureTokenAuth();
        }

        /// <summary>
        /// 
        /// </summary>
        public override void PostInitialize()
        {
            // The front end shows the Google button when this provider is in the list
            var clientId = _appConfiguration["Authentication:Google:ClientId"];
            if (!string.IsNullOrWhiteSpace(clientId))
                IocManager.Resolve<IExternalAuthConfiguration>().Providers.Add(
                    new ExternalLoginProviderInfo(GoogleAuthProviderApi.Name, clientId, "", typeof(GoogleAuthProviderApi)));
        }

        private void ConfigureTokenAuth()
        {
            IocManager.Register<TokenAuthConfiguration>();
            var tokenAuthConfig = IocManager.Resolve<TokenAuthConfiguration>();

            tokenAuthConfig.SecurityKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(_appConfiguration["Authentication:JwtBearer:SecurityKey"]));
            tokenAuthConfig.Issuer = _appConfiguration["Authentication:JwtBearer:Issuer"];
            tokenAuthConfig.Audience = _appConfiguration["Authentication:JwtBearer:Audience"];
            tokenAuthConfig.SigningCredentials = new SigningCredentials(tokenAuthConfig.SecurityKey, SecurityAlgorithms.HmacSha256);
            tokenAuthConfig.Expiration = TimeSpan.FromDays(5);
        }

        /// <summary>
        /// 
        /// </summary>
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(GigGuideWebCoreModule).GetAssembly());

            IocManager.IocContainer.Register(
            Component.For<ICustomPermissionChecker>().Forward<IGigGuidePermissionChecker>().Forward<GigGuidePermissionChecker>().ImplementedBy<GigGuidePermissionChecker>().LifestyleTransient()                );
        }
    }
}
