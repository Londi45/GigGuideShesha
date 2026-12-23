using Shesha.Specifications;
using System;
using System.Linq.Expressions;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain.Access
{
    // What each user can see. Shesha adds a [GlobalSpecification] to every list of that entity,
    // including the generated endpoints, so the filter cannot be forgotten.

    public abstract class OwnClubSpecification<T> : ShaSpecification<T>
    {
        protected OwnClubSpecification(IGigGuideAccess access)
        {
            Access = access;
        }

        protected IGigGuideAccess Access { get; }

        public override Expression<Func<T, bool>> BuildExpression() =>
            Access.HasFullAccess ? x => true : IsInClub(Access.ClubId ?? Guid.Empty);

        protected abstract Expression<Func<T, bool>> IsInClub(Guid clubId);
    }

    [GlobalSpecification]
    public class OwnClubSpecification : OwnClubSpecification<Club>
    {
        public OwnClubSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<Club, bool>> IsInClub(Guid clubId) => x => x.Id == clubId;
    }

    [GlobalSpecification]
    public class OwnClubMemberSpecification : OwnClubSpecification<ClubMember>
    {
        public OwnClubMemberSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<ClubMember, bool>> IsInClub(Guid clubId) => x => x.Club.Id == clubId;
    }

    [GlobalSpecification]
    public class OwnEventSpecification : OwnClubSpecification<Event>
    {
        public OwnEventSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<Event, bool>> IsInClub(Guid clubId) => x => x.Club.Id == clubId;
    }

    [GlobalSpecification]
    public class OwnEntryTypeSpecification : OwnClubSpecification<EntryType>
    {
        public OwnEntryTypeSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<EntryType, bool>> IsInClub(Guid clubId) => x => x.Event.Club.Id == clubId;
    }

    [GlobalSpecification]
    public class OwnDiscountSpecification : OwnClubSpecification<Discount>
    {
        public OwnDiscountSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<Discount, bool>> IsInClub(Guid clubId) => x => x.Event.Club.Id == clubId;
    }

    [GlobalSpecification]
    public class OwnStaffAssignmentSpecification : OwnClubSpecification<StaffAssignment>
    {
        public OwnStaffAssignmentSpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<StaffAssignment, bool>> IsInClub(Guid clubId) => x => x.Event.Club.Id == clubId;
    }

    /// <summary>The door history is for owners and admins only.</summary>
    [GlobalSpecification]
    public class OwnDoorEntrySpecification : OwnClubSpecification<DoorEntry>
    {
        public OwnDoorEntrySpecification(IGigGuideAccess access) : base(access) { }

        protected override Expression<Func<DoorEntry, bool>> IsInClub(Guid clubId) =>
            Access.IsOwner ? x => x.Event.Club.Id == clubId : x => false;
    }
}
