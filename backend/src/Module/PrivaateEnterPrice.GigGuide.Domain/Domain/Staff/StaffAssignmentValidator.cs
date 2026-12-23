using Abp.Dependency;
using FluentValidation;
using PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions;
using Shesha.NHibernate;
using System.Linq;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// Only staff of the event's own club can be assigned to it, and only once per event.
    /// </summary>
    public class StaffAssignmentValidator : AbstractValidator<StaffAssignment>, ITransientDependency
    {
        public StaffAssignmentValidator(ISessionProvider sessionProvider)
        {
            // A missing event or person is reported by [Required] on StaffAssignment.
            When(x => x.Event != null && x.Person != null, () =>
            {
                RuleFor(x => x)
                    .Must(assignment =>
                    {
                        var personId = assignment.Person.Id;
                        var clubId = assignment.Event.Club?.Id;
                        return clubId != null && sessionProvider.QueryStored(session =>
                            session.Query<ClubMember>().Any(m => !m.IsDeleted
                                                                 && m.Person.Id == personId
                                                                 && m.Club.Id == clubId
                                                                 && m.Role == RefListClubRole.Staff));
                    })
                    .WithMessage("This person is not a staff member of the event's club.");

                RuleFor(x => x)
                    .Must(assignment =>
                    {
                        var id = assignment.Id;
                        var personId = assignment.Person.Id;
                        var eventId = assignment.Event.Id;
                        return !sessionProvider.QueryStored(session =>
                            session.Query<StaffAssignment>().Any(a => !a.IsDeleted
                                                                      && a.Id != id
                                                                      && a.Person.Id == personId
                                                                      && a.Event.Id == eventId));
                    })
                    .WithMessage("This person is already assigned to this event.");
            });
        }
    }
}
