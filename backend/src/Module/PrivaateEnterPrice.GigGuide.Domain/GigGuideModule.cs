using System;
using System.Reflection;
using Abp.AspNetCore.Configuration;
using Abp.AutoMapper;
using Abp.Domain.Entities;
using Abp.Domain.Repositories;
using Abp.Modules;
using Castle.MicroKernel.Registration;
using FluentValidation;
using Intent.RoslynWeaver.Attributes;
using PrivaateEnterPrice.GigGuide.Domain.Domain;
using Shesha;
using Shesha.Modules;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;

[assembly: DefaultIntentManaged(Mode.Fully)]
[assembly: IntentTemplate("Boxfusion.Modules.Domain.Module", Version = "1.0")]

namespace PrivaateEnterPrice.GigGuide.Domain
{
    [IntentManaged(Mode.Ignore)]
    /// <summary>
    /// GigGuideCommon Module
    /// </summary>
    [DependsOn(
        typeof(SheshaCoreModule),
        typeof(SheshaApplicationModule)
    )]
    public class GigGuideModule : SheshaModule
    {
        public override SheshaModuleInfo ModuleInfo => new SheshaModuleInfo("PrivaateEnterPrice.GigGuide")
        {
            FriendlyName = "GigGuide",
            Publisher = "PrivaateEnterPrice",
        };
        /// inheritedDoc
        public override void Initialize()
        {
            var thisAssembly = Assembly.GetExecutingAssembly();

            // Validators must be registered as IValidator<T> before the convention below, which would
            // otherwise register them without that interface and Shesha would never run them.
            IocManager.IocContainer.Register(
                Classes.FromAssembly(thisAssembly)
                    .BasedOn(typeof(IValidator<>))
                    .WithServiceAllInterfaces()
                    .LifestyleTransient()
            );

            // These entities are limited to the user's own club, also when one is opened by its id.
            RegisterOwnClubRepository<Club>();
            RegisterOwnClubRepository<ClubMember>();
            RegisterOwnClubRepository<Event>();
            RegisterOwnClubRepository<Artist>();
            RegisterOwnClubRepository<EntryType>();
            RegisterOwnClubRepository<Discount>();
            RegisterOwnClubRepository<StaffAssignment>();
            RegisterOwnClubRepository<DoorEntry>();

            IocManager.RegisterAssemblyByConvention(thisAssembly);

            Configuration.Modules.AbpAutoMapper().Configurators.Add(
                // Scan the assembly for classes which inherit from AutoMapper.Profile
                cfg => cfg.AddMaps(thisAssembly)
            );
        }

        private void RegisterOwnClubRepository<TEntity>() where TEntity : class, IEntity<Guid> =>
            IocManager.IocContainer.Register(
                Component.For<IRepository<TEntity, Guid>>()
                    .ImplementedBy<OwnClubRepository<TEntity>>()
                    .LifestyleTransient()
                    .IsDefault());

        /// inheritedDoc
        public override void PreInitialize()
        {
            base.PreInitialize();
        }

        /// inheritedDoc
        public override void PostInitialize()
        {
            Configuration.Modules.AbpAspNetCore().CreateControllersForAppServices(
                typeof(GigGuideModule).Assembly,
                moduleName: "GigGuideCommon",
                useConventionalHttpVerbs: true);
        }
    }
}
