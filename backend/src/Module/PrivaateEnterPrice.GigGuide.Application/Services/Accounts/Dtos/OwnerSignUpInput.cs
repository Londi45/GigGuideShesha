using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos
{
    public class OwnerSignUpInput : AccountInput
    {
        [Required, StringLength(200)]
        public string? ClubName { get; set; }
    }
}
