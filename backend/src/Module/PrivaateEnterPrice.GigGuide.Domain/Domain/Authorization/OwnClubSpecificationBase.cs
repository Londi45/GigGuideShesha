using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization
{
    /// <summary>
    /// What each user can see. Shesha adds a [GlobalSpecification] to every list of that entity, including the
    /// generated endpoints, so the filter cannot be forgotten. Each entity has its own next to it.
    /// </summary>
    public abstract class OwnClubSpecificationBase<T> : ShaSpecification<T>
    {
        protected OwnClubSpecificationBase(IGigGuideAccess access)
        {
            Access = access;
        }

        protected IGigGuideAccess Access { get; }

        public override Expression<Func<T, bool>> BuildExpression() =>
            Access.HasFullAccess ? x => true : IsInClub(Access.ClubId ?? Guid.Empty);

        protected abstract Expression<Func<T, bool>> IsInClub(Guid clubId);
    }
}
