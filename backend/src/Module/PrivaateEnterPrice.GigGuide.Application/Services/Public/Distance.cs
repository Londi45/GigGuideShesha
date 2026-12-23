using System;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Public
{
    public static class Distance
    {
        private const double EarthRadiusKm = 6371;
        private const double KmPerDegree = 111.2;

        /// <summary>Straight-line distance over the earth (haversine), not the distance by road.</summary>
        public static double InKm(double latitude1, double longitude1, double latitude2, double longitude2)
        {
            var dLat = Radians(latitude2 - latitude1);
            var dLon = Radians(longitude2 - longitude1);
            var a = Math.Pow(Math.Sin(dLat / 2), 2)
                + Math.Cos(Radians(latitude1)) * Math.Cos(Radians(latitude2)) * Math.Pow(Math.Sin(dLon / 2), 2);
            return 2 * EarthRadiusKm * Math.Asin(Math.Min(1, Math.Sqrt(a)));
        }

        /// <summary>How many degrees to look in each direction so that nothing within the radius is missed.</summary>
        public static (double Latitude, double Longitude) DegreesAround(double latitude, double radiusKm)
        {
            var latitudeDegrees = radiusKm / KmPerDegree;
            var narrowest = Math.Cos(Radians(Math.Min(89, Math.Abs(latitude) + latitudeDegrees)));
            return (latitudeDegrees * 1.01, Math.Min(360, radiusKm / (KmPerDegree * narrowest) * 1.01));
        }

        private static double Radians(double degrees) => degrees * Math.PI / 180;
    }
}
