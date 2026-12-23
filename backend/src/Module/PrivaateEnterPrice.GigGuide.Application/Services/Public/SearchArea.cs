using PrivaateEnterPrice.GigGuide.Application.Services.Public.Dtos;namespace PrivaateEnterPrice.GigGuide.Application.Services.Public
{
    /// <summary>
    /// A circle on the map. The database narrows the search down to the square around it (South, North, West, East),
    /// then KmTo gives the exact distance.
    /// </summary>
    public class SearchArea
    {
        private readonly double _latitude;
        private readonly double _longitude;

        /// <summary>The input must have been checked, so that the location is filled in.</summary>
        public SearchArea(INearInput input)
        {
            _latitude = input.Latitude!.Value;
            _longitude = input.Longitude!.Value;
            RadiusKm = input.RadiusKm;

            var (latitudeDegrees, longitudeDegrees) = Distance.DegreesAround(_latitude, RadiusKm);
            South = (decimal)(_latitude - latitudeDegrees);
            North = (decimal)(_latitude + latitudeDegrees);
            West = (decimal)(_longitude - longitudeDegrees);
            East = (decimal)(_longitude + longitudeDegrees);
        }

        public double RadiusKm { get; }
        public decimal South { get; }
        public decimal North { get; }
        public decimal West { get; }
        public decimal East { get; }

        public double KmTo(decimal latitude, decimal longitude) =>
            Distance.InKm(_latitude, _longitude, (double)latitude, (double)longitude);
    }
}
