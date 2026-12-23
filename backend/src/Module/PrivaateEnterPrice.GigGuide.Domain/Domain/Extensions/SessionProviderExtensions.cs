using NHibernate;
using Shesha.NHibernate;
using System;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions
{
    public static class SessionProviderExtensions
    {
        /// <summary>
        /// Runs a query against what is stored in the database, in the same transaction. It uses its own session, so
        /// it neither saves nor sees the unsaved change being checked, and it is safe to call while NHibernate is saving.
        /// Access rules and the soft-delete filter are off here: filter on IsDeleted yourself.
        /// </summary>
        public static T QueryStored<T>(this ISessionProvider sessionProvider, Func<ISession, T> query)
        {
            using var session = sessionProvider.Session
                .SessionWithOptions()
                .Connection()
                .FlushMode(FlushMode.Manual)
                .OpenSession();

            return query(session);
        }
    }
}
