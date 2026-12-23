using Abp.Dependency;
using FluentValidation;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain
{
    /// <summary>
    /// Runs on every create/update through Shesha's generated CRUD endpoints.
    /// </summary>
    public class DiscountValidator : AbstractValidator<Discount>, ITransientDependency
    {
        public DiscountValidator()
        {
            RuleFor(x => x.ValidUntil)
                .GreaterThan(x => x.ValidFrom)
                .When(x => x.ValidFrom.HasValue && x.ValidUntil.HasValue)
                .WithMessage("The discount's end must be after its start.");

            RuleFor(x => x.ValueType)
                .NotNull()
                .WithMessage("Choose whether the discount is a percentage or an amount in rand.");

            RuleFor(x => x.DiscountValue)
                .LessThanOrEqualTo(100)
                .When(x => x.ValueType == RefListDiscountValueType.Percentage)
                .WithMessage("A percentage cannot be more than 100.");
        }
    }
}
