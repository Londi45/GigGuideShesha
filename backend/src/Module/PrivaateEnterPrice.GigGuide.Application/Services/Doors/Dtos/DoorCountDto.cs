using PrivaateEnterPrice.GigGuide.Domain.Domain;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Doors.Dtos
{
    public class DoorCountDto
    {
        public string? EventName { get; set; }
        public RefListEventStatus? Status { get; set; }
        public int MaleCount { get; set; }
        public int FemaleCount { get; set; }
        public int TotalCount => MaleCount + FemaleCount;
        public int? Capacity { get; set; }
    }
}
