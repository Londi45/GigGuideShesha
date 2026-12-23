using System;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Accounts.Dtos
{
    public class MyAccessDto
    {
        /// <summary>Works with every club, through the admin pages.</summary>
        public bool IsAdmin { get; set; }

        /// <summary>The club the user works for. Empty until an admin has made the club active.</summary>
        public Guid? ClubId { get; set; }

        public bool IsOwner { get; set; }

        /// <summary>Their club has not been made active yet. Without this and a club, the user is a customer.</summary>
        public bool IsWaitingForClub { get; set; }
    }
}
