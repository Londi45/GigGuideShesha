using Shesha.Validations;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Domain.Domain.Extensions
{
    public static class InputExtensions
    {
        /// <summary>
        /// Applies the validation attributes ([Required], [Range] and so on) on an input. Shesha does this for the
        /// generated endpoints, but not for our own services, so each of them must call this first.
        /// </summary>
        public static void Check(this object input)
        {
            var errors = new List<ValidationResult>();
            Validator.TryValidateObject(input, new ValidationContext(input), errors, validateAllProperties: true);
            errors.ThrowValidationExceptionIfAny("Your request is not valid!");
        }
    }
}
