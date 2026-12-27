using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos
{
    public class ChangePasswordInput
    {
        [Required, StringLength(100)]
        public string? CurrentPassword { get; set; }

        [Required, StringLength(100, MinimumLength = 8, ErrorMessage = "The password must have at least 8 characters.")]
        public string? NewPassword { get; set; }
    }
}
