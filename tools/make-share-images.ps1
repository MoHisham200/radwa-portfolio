# Makes the browser icons and the link preview picture from the brand logo:
#   public/favicon-32.png, public/favicon-192.png, public/apple-touch-icon.png, public/og.jpg
# The preview is drawn by Microsoft Edge (so it uses the site's own fonts), then saved as JPEG.
# Run from the project root:  .\tools\make-share-images.ps1
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = (Get-Location).Path
$logo = [System.Drawing.Image]::FromFile("$root\public\img\logo\radwa-logo.png")

foreach ($icon in @(@('favicon-32', 32, 0.0), @('favicon-192', 192, 0.04), @('apple-touch-icon', 180, 0.07))) {
  $name, $size, $margin = $icon
  $bitmap = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bitmap)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#E9E9E6'))
  $room = $size * (1 - 2 * $margin)
  $scale = [Math]::Min($room / $logo.Width, $room / $logo.Height)
  $w = [float]($logo.Width * $scale); $h = [float]($logo.Height * $scale)
  $g.DrawImage($logo, [float](($size - $w) / 2), [float](($size - $h) / 2), $w, $h)
  $bitmap.Save("$root\public\$name.png", [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bitmap.Dispose()
}
$logo.Dispose()

# Words come from src/data/site.js, so they are never typed twice.
$words = node --input-type=module -e "import { site } from './src/data/site.js'; console.log(JSON.stringify([site.hero.masthead, site.client.firstName + ' ' + site.client.lastName, site.client.title, site.edition]))" | ConvertFrom-Json
$url = { param($path) ([Uri](Join-Path $root $path)).AbsoluteUri }
$html = @"
<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="$(& $url 'src\styles\tokens.css')">
<style>
@font-face { font-family: 'OG Head'; src: url('$(& $url 'public\fonts\geologica\geologica-100-900.woff2')'); }
@font-face { font-family: 'OG Mono'; src: url('$(& $url 'public\fonts\jetbrains-mono\jetbrains-mono-100-800.woff2')'); }
html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: var(--burgundy); }
body { display: grid; place-items: center; }
.sheet { box-sizing: border-box; width: 1096px; height: 526px; display: grid; grid-template-columns: 330px 1fr; align-items: center; gap: 48px; padding: 48px 56px; background: var(--paper); color: var(--ink); box-shadow: 0 0 0 6px var(--burgundy); }
.mark { display: grid; place-items: center; width: 330px; height: 300px; background: var(--color-background); }
.mark img { width: 300px; height: auto; }
h1 { margin: 0; font: 300 76px/1.05 'OG Head', sans-serif; }
.name { margin: 22px 0 0; padding-top: 20px; border-top: 4px double var(--ink); font: 400 40px/1.2 'OG Head', sans-serif; color: var(--burgundy); }
.role, .edition { margin: 14px 0 0; font: 600 20px/1.6 'OG Mono', monospace; letter-spacing: .06em; }
.edition { font-size: 15px; color: var(--muted); }
</style>
<div class="sheet"><div class="mark"><img src="$(& $url 'public\img\logo\radwa-logo.png')" alt=""></div>
<div><h1>$($words[0])</h1><p class="name">$($words[1])</p><p class="role">$($words[2])</p><p class="edition">$($words[3])</p></div></div>
"@
$work = Join-Path ([IO.Path]::GetTempPath()) 'radwa-og'
New-Item -ItemType Directory -Force $work | Out-Null
[IO.File]::WriteAllText("$work\og.html", $html, (New-Object System.Text.UTF8Encoding($false)))
$edge = "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"
Start-Process $edge -Wait -ArgumentList '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', "--user-data-dir=`"$work\profile`"", '--window-size=1200,630', '--force-device-scale-factor=1', '--virtual-time-budget=4000', "--screenshot=`"$work\og.png`"", "`"$(([Uri]"$work\og.html").AbsoluteUri)`""
$shot = [System.Drawing.Image]::FromFile("$work\og.png")
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$quality = New-Object System.Drawing.Imaging.EncoderParameters(1)
$quality.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]88)
$shot.Save("$root\public\og.jpg", $codec, $quality)
$shot.Dispose()
Get-ChildItem "$root\public" -File | ForEach-Object { "{0}  {1:N0} KB" -f $_.Name, ($_.Length / 1KB) }
