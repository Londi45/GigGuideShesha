using System;
using System.Collections.Generic;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Customers.Dtos
{
    /// <summary>What a customer keeps. The gigs and clubs themselves come from the public endpoints.</summary>
    public class CustomerDto
    {
        public string? FirstName { get; set; }

        /// <summary>The clubs they follow.</summary>
        public List<Guid> ClubIds { get; set; } = [];

        /// <summary>The gigs they are going to that have not ended.</summary>
        public List<Guid> GigIds { get; set; } = [];

        /// <summary>Gigs they were going to that will not happen.</summary>
        public List<CancelledGigDto> Cancelled { get; set; } = [];
    }

    public class CancelledGigDto
    {
        public Guid Id { get; set; }
        public string? Name { get; set; }
        public string? ClubName { get; set; }
        public DateTime? StartDateTime { get; set; }
    }
}
