using Shesha.NHibernate;
using Shesha.NHibernate.Repositories;
using System;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization
{
    /// <summary>
    /// Shesha applies the specifications to lists, but not when one record is opened by its id. This does both,
    /// so a record of another club looks the same as one that does not exist.
    /// </summary>
    public class OwnClubRepository<TEntity> : NhRepositoryBase<TEntity, Guid>
        where TEntity : class, Abp.Domain.Entities.IEntity<Guid>
    {
        private readonly IGigGuideAccess _access;

        public OwnClubRepository(ISessionProvider sessionProvider, IGigGuideAccess access) : base(sessionProvider)
        {
            _access = access;
        }

        public override TEntity FirstOrDefault(Guid id) =>
            _access.HasFullAccess ? base.FirstOrDefault(id) : FirstOrDefault(x => x.Id == id);

        public override Task<TEntity> FirstOrDefaultAsync(Guid id) =>
            _access.HasFullAccess ? base.FirstOrDefaultAsync(id) : FirstOrDefaultAsync(x => x.Id == id);
    }
}
