# Builds the published media from the originals in /content (only read, never changed):
#   public/img/...   WebP pictures in several widths
#   public/video/... H.264 videos with short names
#   src/data/media.js with the real pixel size of every item
# Pictures are scaled down, never cropped. Camera and file metadata is not copied.
# Needs ffmpeg (winget install Gyan.FFmpeg). Run from the project root:
#   .\tools\prepare-media.ps1              everything
#   .\tools\prepare-media.ps1 -SkipVideo   pictures only (videos already made are kept)
param([switch]$SkipVideo)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = (Get-Location).Path
$content = Join-Path $root 'content'
$slugs = 'tjartii', 'besharp', 'digitopia', 'mapcore', 'sheraa', 'sliply', 'nifas', 'rubaiyat'
$brand = 'on-set', 'radwa-portrait 2', 'radwa-portrait 3', 'radwa-portrait', 'teaching-team'
$utf8 = New-Object System.Text.UTF8Encoding($false)

# Logo animations: kept at their real size unless listed here (width = height for a square one),
# and the quality (crf) used for each.
$logoSide = @{ digitopia = 1500 }
$logoCrf = @{ digitopia = 23 }

# Designs left out of the site (file names, matched with -like).
#  - analytics screenshots are not designs
#  - Tjartii: the best 10 of 15 are kept (docs/media-inventory.md says why the others are out):
#    the logo mock-up, the holiday greeting, the first slide of a swipe post, the mock social
#    post and the one using film characters owned by others.
$skip = @{
  nifas = '*Monthly Report*', '*4.20.28 PM (4)*'
  tjartii = 'Artboard 2 (21) (1).png', 'eid-1.png', '*11.15.33 PM (4) (1).jpeg', '*10.26.01 AM.jpeg', '*2024-09-05 at 12.14.17 PM.jpeg'
}

function Find-Tool($name) {
  $found = (Get-Command $name -ErrorAction SilentlyContinue).Source
  if (-not $found) {
    $found = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\Gyan.FFmpeg*" -Recurse -Filter "$name.exe" -ErrorAction SilentlyContinue |
      Select-Object -First 1 -ExpandProperty FullName
  }
  if (-not $found) { throw "$name not found. Install it with: winget install Gyan.FFmpeg" }
  $found
}
$ffmpeg = Find-Tool 'ffmpeg'
$ffprobe = Find-Tool 'ffprobe'

$work = Join-Path ([IO.Path]::GetTempPath()) 'radwa-media'
New-Item -ItemType Directory -Force $work | Out-Null

function Save-Webp($bitmap, $to, $quality = 78) {
  $png = Join-Path $work 'step.png'
  $bitmap.Save($png, [System.Drawing.Imaging.ImageFormat]::Png)
  & $ffmpeg -hide_banner -loglevel error -y -i $png -c:v libwebp -quality $quality -compression_level 6 -preset picture $to
  if ($LASTEXITCODE) { throw "ffmpeg failed for $to" }
}

function Resize-Bitmap($source, $w, $h) {
  $bitmap = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bitmap)
  $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  # Transparent areas sit on the theme's light background (#E9E9E6), never on pure white.
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml('#E9E9E6'))
  $g.DrawImage($source, 0, 0, $w, $h)
  $g.Dispose()
  $bitmap
}

# Private details blurred in the published copy only. Each area is a polygon given as
# fractions of the picture (x,y pairs).
#  - teaching-team: the participant's name on the certificate, and the handwritten card
#    (it carries that name and other people's names).
$redact = @{
  'teaching-team' = @(
    @(0.543, 0.723, 0.630, 0.718, 0.633, 0.747, 0.546, 0.752),
    @(0.416, 0.759, 0.469, 0.7215, 0.620, 0.791, 0.558, 0.842, 0.447, 0.797)
  )
}

function Hide-Areas($image, $areas) {
  # The whole picture shrunk very small, then drawn back only inside each area: unreadable.
  $tiny = New-Object System.Drawing.Bitmap 70, ([int](70 * $image.Height / $image.Width))
  $g = [System.Drawing.Graphics]::FromImage($tiny); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($image, 0, 0, $tiny.Width, $tiny.Height); $g.Dispose()
  $result = New-Object System.Drawing.Bitmap $image.Width, $image.Height
  $g = [System.Drawing.Graphics]::FromImage($result)
  $g.DrawImage($image, 0, 0, $image.Width, $image.Height)
  $g.InterpolationMode = 'HighQualityBilinear'; $g.PixelOffsetMode = 'HighQuality'
  foreach ($area in $areas) {
    $points = for ($i = 0; $i -lt $area.Count; $i += 2) { New-Object System.Drawing.PointF ([float]($area[$i] * $image.Width)), ([float]($area[$i + 1] * $image.Height)) }
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath; $path.AddPolygon([System.Drawing.PointF[]]$points)
    $g.SetClip($path)
    $g.DrawImage($tiny, 0, 0, $image.Width, $image.Height)
    $g.ResetClip(); $path.Dispose()
  }
  $g.Dispose(); $tiny.Dispose()
  $result
}

# Writes <name>.webp plus 360 and 720 wide copies, and returns the size line for media.js.
function Export-Picture($from, $folder, $name, $maxSide, $quality = 78, $widths = @(360, 720)) {
  $image = [System.Drawing.Image]::FromFile($from)
  try {
    if ($image.PropertyIdList -contains 274) {
      $turn = @{ 3 = 'Rotate180FlipNone'; 6 = 'Rotate90FlipNone'; 8 = 'Rotate270FlipNone' }[[int]$image.GetPropertyItem(274).Value[0]]
      if ($turn) { $image.RotateFlip($turn) }
    }
    $scale = [Math]::Min(1.0, $maxSide / [Math]::Max($image.Width, $image.Height))
    $w = [int][Math]::Round($image.Width * $scale)
    $h = [int][Math]::Round($image.Height * $scale)
    if ($redact[$name]) {
      $hidden = Hide-Areas $image $redact[$name]
      $full = Resize-Bitmap $hidden $w $h
      $hidden.Dispose()
    } else { $full = Resize-Bitmap $image $w $h }
    Save-Webp $full (Join-Path $folder "$name.webp") $quality
    $sizes = @()
    foreach ($small in $widths) {
      # A copy almost as wide as the full picture would only add weight.
      if ($small -gt $w * 0.9) { continue }
      $copy = Resize-Bitmap $full $small ([int][Math]::Round($h * $small / $w))
      Save-Webp $copy (Join-Path $folder "$name-$small.webp") $quality
      $copy.Dispose()
      $sizes += $small
    }
    $full.Dispose()
    "w: $w, h: $h, small: [$($sizes -join ', ')]"
  } finally { $image.Dispose() }
}

function Reset-Folder($path) {
  if (Test-Path $path) { Remove-Item -Recurse -Force $path }
  New-Item -ItemType Directory -Force $path | Out-Null
}

$brandOut = Join-Path $root 'public\img\brand'
Reset-Folder $brandOut
$lines = @(
  '// Generated by tools/prepare-media.ps1. Real sizes keep every frame at the media ratio.',
  '// Paths start from the site''s base, so the site also works under a sub-folder.',
  'const at = (file) => `${import.meta.env.BASE_URL}${file}`;',
  '',
  'export const media = {', '  brand: {')
foreach ($base in $brand) {
  $file = Get-ChildItem "$content\brand" -File | Where-Object BaseName -eq $base
  if (-not $file) { throw "missing brand picture: $base" }
  # Spaces become dashes in the published names; the originals keep their names.
  $key = $base -replace ' ', '-'
  $size = Export-Picture $file.FullName $brandOut $key 1400
  $lines += "    '$key': { src: at('img/brand/$key.webp'), $size },"
}
$lines += '  },', '  projects: {'

$videoOut = Join-Path $root 'public\video'
New-Item -ItemType Directory -Force $videoOut | Out-Null
$sourceList = Get-Content -Raw -Encoding UTF8 "$root\docs\media-sources.json" | ConvertFrom-Json

foreach ($slug in $slugs) {
  $folder = Join-Path $root "public\img\projects\$slug"
  Reset-Folder $folder
  $lines += "    $slug`: {", '      images: ['
  $all = @(Get-ChildItem "$content\projects\$slug" -File | Where-Object {
      $file = $_
      $file.Extension -match '^\.(jpe?g|png)$' -and -not ($skip[$slug] | Where-Object { $file.Name -like $_ })
    } | Sort-Object Name)
  # Files named with a plain number (1, 2, 02, 10) come first in numeric order, whatever the
  # extension; every other file follows in its name order.
  $numbered = @($all | Where-Object { $_.BaseName -match '^\d+$' } | Sort-Object { [int]$_.BaseName })
  $all = @($numbered) + @($all | Where-Object { $_.BaseName -notmatch '^\d+$' })
  $n = 0
  for ($i = 0; $i -lt $all.Count; $i++) {
    $n++; $name = '{0:D2}' -f $n
    $size = Export-Picture $all[$i].FullName $folder $name 1200
    $lines += "        { src: at('img/projects/$slug/$name.webp'), $size },"
  }
  $lines += '      ],', '      videos: ['
  $v = 0
  # Same order as the "file" videos in src/data/projects.js.
  foreach ($relative in @($sourceList.$slug | Where-Object { $_ })) {
    $v++; $name = '{0}-{1:D2}.mp4' -f $slug, $v
    $target = Join-Path $videoOut $name
    if (-not ($SkipVideo -and (Test-Path $target))) {
      # One original has a path past the Windows limit, so it is copied to a short name first.
      $short = Join-Path $work 'source.mp4'
      [IO.File]::Copy('\\?\' + (Join-Path $root ($relative -replace '/', '\')), $short, $true)
      # Short side at most 720px, H.264, sound kept, ready to start before fully downloaded.
      $fit = "scale='if(gt(iw,ih),-2,min(720,iw))':'if(gt(iw,ih),min(720,ih),-2)',fps='min(30,source_fps)'"
      & $ffmpeg -hide_banner -loglevel error -y -i $short -map 0:v:0 -map '0:a:0?' -vf $fit -c:v libx264 -preset slow -crf 28 -profile:v high -pix_fmt yuv420p -c:a aac -b:a 96k -ac 2 -map_metadata -1 -movflags +faststart $target
      if ($LASTEXITCODE) { throw "ffmpeg failed for $name" }
    }
    $probe = & $ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $target
    $w, $h = $probe.Trim().Split(',')[0..1]
    $lines += "        { src: at('video/$name'), w: $w, h: $h },"
  }
  $lines += '      ],'
  # A logo animation (videos/logo.mp4) gets its own screen: kept at its real size, no sound,
  # high quality so the logo's edges stay clean, plus a poster frame near its end.
  $logo = Join-Path $content "projects\$slug\videos\logo.mp4"
  if (Test-Path $logo) {
    $logoName = "$slug-logo.mp4"
    $logoTarget = Join-Path $videoOut $logoName
    $posterName = 'logo-poster.webp'
    if (-not ($SkipVideo -and (Test-Path $logoTarget))) {
      $logoFit = if ($logoSide[$slug]) { @('-vf', "scale=$($logoSide[$slug]):$($logoSide[$slug]):flags=lanczos") } else { @() }
      $crf = if ($logoCrf[$slug]) { $logoCrf[$slug] } else { 21 }
      & $ffmpeg -hide_banner -loglevel error -y -i $logo -map 0:v:0 -an @logoFit -c:v libx264 -preset slow -crf $crf -profile:v high -pix_fmt yuv420p -map_metadata -1 -movflags +faststart $logoTarget
      if ($LASTEXITCODE) { throw "ffmpeg failed for $logoName" }
    }
    $length = [double](& $ffprobe -v error -show_entries format=duration -of csv=p=0 $logoTarget)
    $at = [Math]::Max(0, $length - 0.4).ToString([Globalization.CultureInfo]::InvariantCulture)
    & $ffmpeg -hide_banner -loglevel error -y -ss $at -i $logoTarget -frames:v 1 -c:v libwebp -quality 92 -compression_level 6 -preset picture (Join-Path $folder $posterName)
    if ($LASTEXITCODE) { throw "ffmpeg failed for the $slug poster" }
    $probe = & $ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $logoTarget
    $w, $h = $probe.Trim().Split(',')[0..1]
    $lines += "      logo: { src: at('video/$logoName'), poster: at('img/projects/$slug/$posterName'), w: $w, h: $h },"
  }
  # An Instagram carousel post kept apart from the regular designs (content/projects/<slug>/carousel).
  $carouselFolder = Join-Path $content "projects\$slug\carousel"
  if (Test-Path $carouselFolder) {
    $slides = @(Get-ChildItem $carouselFolder -File | Where-Object { $_.Extension -match '^\.(jpe?g|png)$' -and $_.BaseName -match '^\d+$' } | Sort-Object { [int]$_.BaseName } -Descending)
    $lines += '      carousel: ['
    for ($c = 0; $c -lt $slides.Count; $c++) {
      $name = 'carousel-{0:D2}' -f ($c + 1)
      $size = Export-Picture $slides[$c].FullName $folder $name 1200
      $lines += "        { src: at('img/projects/$slug/$name.webp'), $size },"
    }
    $lines += '      ],'
  }
  $lines += '    },'
  "$slug`: $n pictures, $v videos"
}
$lines += '  },', '  results: {'
# Results dashboards hold small numbers: kept at their real size, high quality, wider copies.
$resultsOut = Join-Path $root 'public\img\results'
Reset-Folder $resultsOut
$resultFiles = @(Get-ChildItem "$content\results" -File | Where-Object { $_.Extension -match '^\.(jpe?g|png)$' } | Sort-Object Name)
for ($r = 0; $r -lt $resultFiles.Count; $r++) {
  $key = 'case-study-{0:D2}' -f ($r + 1)
  $size = Export-Picture $resultFiles[$r].FullName $resultsOut $key 2400 92 @(720, 1200)
  $lines += "    '$key': { src: at('img/results/$key.webp'), $size },"
}
$lines += '  },', '};'
[IO.File]::WriteAllText("$root\src\data\media.js", (($lines -join "`n") + "`n"), $utf8)
Remove-Item -Recurse -Force $work
'wrote src/data/media.js'
