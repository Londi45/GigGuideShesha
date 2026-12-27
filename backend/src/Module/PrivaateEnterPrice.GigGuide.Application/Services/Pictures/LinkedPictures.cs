using System;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Pictures
{
    /// <summary>Which club or event has pictures to download. One of the two is filled in.</summary>
    [Serializable]
    public class LinkedPictures
    {
        public Guid? ClubId { get; set; }
        public Guid? EventId { get; set; }
    }
}
