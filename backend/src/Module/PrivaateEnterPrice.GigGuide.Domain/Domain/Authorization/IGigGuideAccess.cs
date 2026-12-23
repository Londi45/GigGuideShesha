using System;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain.Authorization
{
    /// <summary>
    /// What the current user may do. Admins may do everything. Owners and staff are limited to their own club
    /// (see <see cref="ClubMember"/>). Everybody else, including somebody who is not signed in, gets nothing:
    /// customers are served by PublicAppService.
    /// </summary>
    public interface IGigGuideAccess
    {
        /// <summary>True for admins and inside <see cref="RunAsSystem"/>.</summary>
        bool HasFullAccess { get; }

        /// <summary>True inside <see cref="RunAsSystem"/>.</summary>
        bool IsRunningAsSystem { get; }

        /// <summary>The user's club, or null when they have none or it is not active.</summary>
        Guid? ClubId { get; }

        /// <summary>True when the user owns <see cref="ClubId"/>.</summary>
        bool IsOwner { get; }

        /// <summary>
        /// Lifts the limits for work the app does itself, such as sign-up and imports. Call SaveChangesAsync before
        /// disposing it: changes that are saved later are checked against the current user again.
        /// </summary>
        IDisposable RunAsSystem();
    }
}
