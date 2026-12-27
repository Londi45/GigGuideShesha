using System;
using System.IO;
using System.Threading.Tasks;

namespace PrivaateEnterPrice.GigGuide.Application.Services.Pictures
{
    /// <summary>The pictures Gig Guide accepts. Other files could be anything, also a web page with a script in it.</summary>
    public static class PictureFormat
    {
        public const int MostBytes = 10 * 1024 * 1024;

        /// <summary>Looks at the first bytes. What somebody calls the file proves nothing.</summary>
        /// <returns>The file extension, or nothing when it is not a JPG, PNG or WebP</returns>
        public static string? ExtensionOf(ReadOnlySpan<byte> content)
        {
            if (content.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF]))
                return ".jpg";
            if (content.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]))
                return ".png";
            return content.Length >= 12 && content.StartsWith("RIFF"u8) && content[8..].StartsWith("WEBP"u8) ? ".webp" : null;
        }

        /// <summary>The name and the content must agree, because the name decides how a browser opens the file.</summary>
        public static async Task<bool> IsPictureAsync(string fileName, long length, Stream content)
        {
            var start = new byte[12];
            var read = await content.ReadAtLeastAsync(start, start.Length, throwOnEndOfStream: false);
            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            return length <= MostBytes && ExtensionOf(start.AsSpan(0, read)) == (extension == ".jpeg" ? ".jpg" : extension);
        }
    }
}
