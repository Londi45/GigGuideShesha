using Abp.Dependency;
using System;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Sockets;
using System.Threading;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Pictures
{
    public record DownloadedPicture(byte[] Content, string Extension);

    /// <summary>
    /// Fetches a picture from a link that somebody typed or a scraper found. The link can point anywhere, so it only
    /// connects to public internet addresses (never to this server or its network) and only keeps real pictures.
    /// </summary>
    public class PictureDownloader : ISingletonDependency
    {
        private const int MostBytes = 10 * 1024 * 1024;
        private const int MostRedirects = 3;

        private static readonly HttpClient Client = new(new SocketsHttpHandler
        {
            // Runs for every connection, so also after a redirect
            ConnectCallback = ConnectAsync,
            MaxAutomaticRedirections = MostRedirects,
            UseCookies = false,
            UseProxy = false
        })
        {
            Timeout = TimeSpan.FromSeconds(30),
            MaxResponseContentBufferSize = MostBytes,
            DefaultRequestHeaders = { { "User-Agent", "GigGuide/1.0" }, { "Accept", "image/jpeg,image/png,image/webp" } }
        };

        /// <summary>Empty when the link does not lead to a JPG, PNG or WebP of at most 10 MB.</summary>
        /// <exception cref="HttpRequestException">The other website could not be reached.</exception>
        public async Task<DownloadedPicture?> GetAsync(string link)
        {
            if (!Uri.TryCreate(link.Trim(), UriKind.Absolute, out var address)
                || (address.Scheme != Uri.UriSchemeHttp && address.Scheme != Uri.UriSchemeHttps)
                || !address.IsDefaultPort)
                return null;

            using var response = await Client.GetAsync(address);
            if (!response.IsSuccessStatusCode)
                return null;

            var content = await response.Content.ReadAsByteArrayAsync();
            return ExtensionOf(content) is { } extension ? new DownloadedPicture(content, extension) : null;
        }

        private static async ValueTask<Stream> ConnectAsync(SocketsHttpConnectionContext context, CancellationToken cancellation)
        {
            var addresses = (await Dns.GetHostAddressesAsync(context.DnsEndPoint.Host, cancellation)).Where(IsPublic).ToArray();
            if (addresses.Length == 0)
                throw new HttpRequestException($"{context.DnsEndPoint.Host} is not on the public internet.");

            var socket = new Socket(SocketType.Stream, ProtocolType.Tcp) { NoDelay = true };
            try
            {
                // The addresses that were checked, not the name: it could lead somewhere else the second time
                await socket.ConnectAsync(addresses, context.DnsEndPoint.Port, cancellation);
                return new NetworkStream(socket, ownsSocket: true);
            }
            catch
            {
                socket.Dispose();
                throw;
            }
        }

        public static bool IsPublic(IPAddress address)
        {
            if (address.IsIPv4MappedToIPv6)
                address = address.MapToIPv4();
            var part = address.GetAddressBytes();

            // Only the range of real IPv6 addresses, without those that carry an IPv4 address
            if (address.AddressFamily == AddressFamily.InterNetworkV6)
                return (part[0] & 0xE0) == 0x20 && !(part[0] == 0x20 && part[1] == 0x02) && !address.IsIPv6Teredo;

            return part[0] switch
            {
                0 or 10 or 127 or >= 224 => false,
                100 => part[1] is < 64 or > 127,
                169 => part[1] != 254,
                172 => part[1] is < 16 or > 31,
                192 => part[1] != 168 && !(part[1] == 0 && part[2] == 0),
                198 => part[1] is not (18 or 19),
                _ => true
            };
        }

        /// <summary>Looks at the first bytes. What the other website calls the file proves nothing.</summary>
        private static string? ExtensionOf(ReadOnlySpan<byte> content)
        {
            if (content.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF]))
                return ".jpg";
            if (content.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))
                return ".png";
            return content.Length > 12 && content.StartsWith("RIFF"u8) && content[8..].StartsWith("WEBP"u8) ? ".webp" : null;
        }
    }
}
