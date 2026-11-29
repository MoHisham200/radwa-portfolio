# Cuts the logo (black RADWA with a brush circle) out of its light background, without redrawing it.
# Every pixel is split into "black ink" and "brush" amounts, so the brush keeps its texture;
# the black stays black and the brush takes the brand burgundy #6B1C23.
# The small Arabic line under the word is removed (the site is English only).
# Reads the newest .jpeg in content/brand that is not a portrait (never modified).
# Writes public/img/logo/radwa-logo.png (intro, footer) and radwa-logo-small.png (header, avatars).
# The site loads WebP copies (lossy with transparency): the full one scaled to 640x219.
# Run from the project root:  .\tools\make-logo.ps1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Drawing.Drawing2D; using System.Runtime.InteropServices;
public static class LogoCutter {
  public static string Run(string source, string folder, int lightInk) {
    string suffix = lightInk == 1 ? "-dark" : "";
    using (var input = new Bitmap(source)) {
      int w = input.Width, h = input.Height;
      var data = input.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
      var px = new byte[w * h * 4]; Marshal.Copy(data.Scan0, px, 0, px.Length); input.UnlockBits(data);
      // Background: average of the four corners.
      double[] bg = new double[3];
      int[][] corners = { new[] { 8, 8 }, new[] { w - 9, 8 }, new[] { 8, h - 9 }, new[] { w - 9, h - 9 } };
      foreach (var c in corners) { int i = (c[1] * w + c[0]) * 4; bg[0] += px[i + 2] / 4.0; bg[1] += px[i + 1] / 4.0; bg[2] += px[i] / 4.0; }
      // Brush colour in the photo: the strongest red pixels.
      double sr = 0, sg = 0, sb = 0; int n = 0;
      for (int i = 0; i < px.Length; i += 4) { int r = px[i + 2], g = px[i + 1], b = px[i]; if (r - g > 90 && r < 200) { sr += r; sg += g; sb += b; n++; } }
      double[] brush = { sr / n, sg / n, sb / n };
      // Unmix each pixel: p = bg + k * (0 - bg) + q * (brush - bg), solved on the red and green channels.
      double a11 = -bg[0], a12 = brush[0] - bg[0], a21 = -bg[1], a22 = brush[1] - bg[1];
      double det = a11 * a22 - a12 * a21;
      var ink = new float[w * h]; var red = new float[w * h];
      for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
        int i = (y * w + x) * 4;
        double dr = px[i + 2] - bg[0], dg = px[i + 1] - bg[1];
        double k = (dr * a22 - a12 * dg) / det, q = (a11 * dg - a21 * dr) / det;
        k = Math.Max(0, Math.Min(1, k)); q = Math.Max(0, Math.Min(1, q));
        if (k + q < 0.06) { k = 0; q = 0; }
        ink[y * w + x] = (float)k; red[y * w + x] = (float)q;
      }
      // The Arabic line: black ink below the word, right of centre.
      int wordBottom = 0;
      for (int y = 0; y < h; y++) { int count = 0; for (int x = 0; x < w; x++) if (ink[y * w + x] > 0.6) count++; if (count > w / 8) wordBottom = y; }
      for (int y = wordBottom + 12; y < h; y++) for (int x = 0; x < w; x++) ink[y * w + x] = 0;
      // Its soft grey edges read as faint brush, so its own corner is cleared completely
      // (right of 63% of the width and below the circle at that point).
      for (int y = wordBottom + 36; y < h; y++) for (int x = (int)(w * 0.63); x < (int)(w * 0.77); x++) red[y * w + x] = 0;
      int minX = w, minY = h, maxX = 0, maxY = 0;
      for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) {
        if (ink[y * w + x] + red[y * w + x] > 0.15) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
      }
      int pad = 14;
      var box = Rectangle.FromLTRB(Math.Max(0, minX - pad), Math.Max(0, minY - pad), Math.Min(w, maxX + pad), Math.Min(h, maxY + pad));
      using (var full = new Bitmap(box.Width, box.Height, PixelFormat.Format32bppArgb)) {
        var o = full.LockBits(new Rectangle(0, 0, box.Width, box.Height), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
        var op = new byte[box.Width * box.Height * 4];
        for (int y = 0; y < box.Height; y++) for (int x = 0; x < box.Width; x++) {
          int s = (y + box.Y) * w + x + box.X, d = (y * box.Width + x) * 4;
          double k = ink[s], q = red[s], a = Math.Min(1, k + q);
          if (a <= 0) continue;
          // Black over brush stays black; the brush alone is burgundy.
          double share = q / (k + q);
          double rest = (1 - share) * lightInk;
          op[d + 2] = (byte)Math.Round(0x6B * share + 0xE9 * rest); op[d + 1] = (byte)Math.Round(0x1C * share + 0xE9 * rest); op[d] = (byte)Math.Round(0x23 * share + 0xE6 * rest);
          op[d + 3] = (byte)Math.Round(a * 255);
        }
        Marshal.Copy(op, 0, o.Scan0, op.Length); full.UnlockBits(o);
        full.Save(folder + "\\radwa-logo" + suffix + ".png", ImageFormat.Png);
        int sw = 320, sh = (int)Math.Round(box.Height * 320.0 / box.Width);
        using (var small = new Bitmap(sw, sh, PixelFormat.Format32bppArgb))
        using (var g = Graphics.FromImage(small)) {
          g.InterpolationMode = InterpolationMode.HighQualityBicubic; g.PixelOffsetMode = PixelOffsetMode.HighQuality;
          using (var attrs = new ImageAttributes()) {
            attrs.SetWrapMode(WrapMode.TileFlipXY);
            g.DrawImage(full, new Rectangle(0, 0, sw, sh), 0, 0, box.Width, box.Height, GraphicsUnit.Pixel, attrs);
          }
          if (lightInk == 0) small.Save(folder + "\\radwa-logo-small.png", ImageFormat.Png);
        }
      }
      return String.Format("{0}x{1} (brush {2:F0},{3:F0},{4:F0}; Arabic line removed below y={5})", box.Width, box.Height, brush[0], brush[1], brush[2], wordBottom);
    }
  }
}
'@
$root = (Get-Location).Path
$source = Get-ChildItem "$root\content\brand" -File -Filter *.jpeg | Where-Object BaseName -notlike 'radwa*' | Sort-Object LastWriteTime | Select-Object -Last 1
$folder = Join-Path $root 'public\img\logo'
New-Item -ItemType Directory -Force $folder | Out-Null
"logo cut to " + [LogoCutter]::Run($source.FullName, $folder, 0)
# For black backgrounds.
[void][LogoCutter]::Run($source.FullName, $folder, 1)
Get-ChildItem $folder | ForEach-Object { "{0}  {1:N0} KB" -f $_.Name, ($_.Length / 1KB) }
