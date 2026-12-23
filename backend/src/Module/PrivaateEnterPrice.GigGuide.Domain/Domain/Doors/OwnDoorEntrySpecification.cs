using PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization;
using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>The door history is for owners and admins only.</summary>
    [GlobalSpecification]
    public class OwnDoorEntrySpecification : OwnClubSpecificationBase<DoorEntry>
    {
        public OwnDoorEntrySpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<DoorEntry, bool>> IsInClub(Guid clubId) =>
            Access.IsOwner ? x => x.Event.Club.Id == clubId : x => false;
    }
}
