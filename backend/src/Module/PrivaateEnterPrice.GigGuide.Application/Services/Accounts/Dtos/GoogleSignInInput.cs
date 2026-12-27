using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos
{
    public class GoogleSignInInput
    {
        /// <summary>What Google gives the browser after somebody has chosen their account.</summary>
        [Required, StringLength(5000)]
        public string? Credential { get; set; }

        /// <summary>Only to connect Google to an account that exists already.</summary>
        [StringLength(100)]
        public string? Password { get; set; }
    }
}
