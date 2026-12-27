using Abp.Dependency;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Shesha.Authorization.Users;
using System;
using System.Collections.Generic;
using System.Linq;

namespace PrivaateEnterPrice.GigGuide.Web.Host.Startup
{
    /// <summary>
    /// The project is public, so everybody can read the keys and the first password in it. Outside a developer's computer
    /// the app does not start with those. The message says what to set; environment variables are the best place.
    /// </summary>
    public static class LiveServerChecks
    {
        private const string KnownPassword = "123qwe";
        private const int ShortestKey = 32;

        /// <summary>Parts of the values that are in the project</summary>
        private static readonly string[] KnownKeys = ["CHANGE-THIS", "ZKRWT6TL5P13O0C5962YEBT2"];

        public static void CheckSettings(IWebHostEnvironment environment, IConfiguration configuration)
        {
            if (environment.IsDevelopment())
                return;

            var problems = new List<string>();
            foreach (var name in new[] { "Authentication:JwtBearer:SecurityKey", "Authentication:EncryptionPassPhrase" })
            {
                var value = configuration[name] ?? "";
                if (value.Length < ShortestKey || KnownKeys.Any(known => value.Contains(known, StringComparison.OrdinalIgnoreCase)))
                    problems.Add($"{name} must be a new random text of at least {ShortestKey} characters.");
            }

            var origins = configuration["App:CorsOrigins"] ?? "";
            if (origins.Contains('*') || origins.Contains("http://", StringComparison.OrdinalIgnoreCase))
                problems.Add("App:CorsOrigins must be the https address of the website, for example https://gigguide.example.");

            Refuse(problems);
        }

        /// <summary>Also switches on the lock after wrong passwords, for accounts made before that was the default.</summary>
        public static void CheckAccounts(IWebHostEnvironment environment, IConfiguration configuration, IIocResolver resolver)
        {
            using var unitOfWorkManager = resolver.ResolveAsDisposable<IUnitOfWorkManager>();
            using var users = resolver.ResolveAsDisposable<IRepository<User, long>>();
            using var unitOfWork = unitOfWorkManager.Object.Begin();

            foreach (var user in users.Object.GetAll().Where(u => !u.IsLockoutEnabled).ToList())
                user.IsLockoutEnabled = true;

            if (!environment.IsDevelopment())
            {
                var hasher = new PasswordHasher<User>();
                foreach (var admin in users.Object.GetAll().Where(u => u.UserName == "admin" && u.IsActive).ToList())
                {
                    if (hasher.VerifyHashedPassword(admin, admin.Password, KnownPassword) == PasswordVerificationResult.Failed)
                        continue;

                    var password = configuration["Authentication:FirstAdminPassword"] ?? "";
                    if (password.Length < 12 || password == KnownPassword)
                        Refuse(["The admin still has the password that is in the project. Set Authentication:FirstAdminPassword to a new one of at least 12 characters and start again."]);
                    admin.Password = hasher.HashPassword(admin, password);
                    admin.SecurityStamp = Guid.NewGuid().ToString("N");
                }
            }

            unitOfWork.Complete();
        }

        private static void Refuse(List<string> problems)
        {
            if (problems.Count > 0)
                throw new InvalidOperationException("Gig Guide is not safe to put online yet. " + string.Join(" ", problems));
        }
    }
}
