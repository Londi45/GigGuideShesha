using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Application.Accounts
{
    public class AccountInput
    {
        [Required, StringLength(50)]
        public string? FirstName { get; set; }

        [Required, StringLength(50)]
        public string? LastName { get; set; }

        /// <summary>Also the username.</summary>
        [Required, EmailAddress, StringLength(100)]
        public string? EmailAddress { get; set; }

        [RegularExpression(@"^\+?[0-9 ()-]{9,20}$", ErrorMessage = "Enter a valid mobile number, like 082 123 4567.")]
        public string? MobileNumber { get; set; }

        [Required, StringLength(100, MinimumLength = 8, ErrorMessage = "The password must have at least 8 characters.")]
        public string? Password { get; set; }
    }

    public class OwnerSignUpInput : AccountInput
    {
        [Required, StringLength(200)]
        public string? ClubName { get; set; }
    }
}
