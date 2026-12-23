using Abp.Dependency;
using FluentValidation;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha.NHibernate;
using System.Linq;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// A person can belong to only one club, and only once.
    /// </summary>
    public class ClubMemberValidator : AbstractValidator<ClubMember>, ITransientDependency
    {
        public ClubMemberValidator(ISessionProvider sessionProvider)
        {
            RuleFor(x => x)
                .Must(member =>
                {
                    var id = member.Id;
                    var personId = member.Person.Id;
                    return !sessionProvider.QueryStored(session =>
                        session.Query<ClubMember>().Any(m => !m.IsDeleted && m.Id != id && m.Person.Id == personId));
                })
                .When(x => x.Person != null)
                .WithMessage("This person already belongs to a club.");
        }
    }
}
