using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos
{
    public class PeopleInput
    {
        [StringLength(100)]
        public string? Search { get; set; }

        [Range(0, int.MaxValue)]
        public int SkipCount { get; set; }

        [Range(1, 50)]
        public int MaxResultCount { get; set; } = 20;
    }

    public class PeoplePageDto
    {
        public int TotalCount { get; set; }
        public List<AccountDto> Items { get; set; } = [];
    }

    /// <summary>Somebody with a login.</summary>
    public class AccountDto
    {
        public long UserId { get; set; }
        public string? Name { get; set; }
        public string? EmailAddress { get; set; }
        public string? MobileNumber { get; set; }

        /// <summary>For example "Owner of Velvet Taxi", "Admin" or "Customer"</summary>
        public string Role { get; set; } = "";
        public bool IsActive { get; set; }
        public bool IsMe { get; set; }
        public DateTime? LastSignIn { get; set; }
    }

    public class SetPasswordInput
    {
        [Required]
        public long? UserId { get; set; }

        [Required, StringLength(100, MinimumLength = 8, ErrorMessage = "The password must have at least 8 characters.")]
        public string? NewPassword { get; set; }
    }

    public class SwitchAccountInput
    {
        [Required]
        public long? UserId { get; set; }

        [Required]
        public bool? IsActive { get; set; }
    }
}
