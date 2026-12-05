Add-Type -AssemblyName System.Drawing

$ErrorActionPreference = 'Stop'
$baseDir = Join-Path (Get-Location) 'public\assets\properties'
$galleryDir = Join-Path $baseDir 'gallery'
New-Item -ItemType Directory -Force -Path $galleryDir | Out-Null

function HexColor([string]$hex, [int]$alpha = 255) {
    $hex = $hex.TrimStart('#')
    $r = [Convert]::ToInt32($hex.Substring(0,2), 16)
    $g = [Convert]::ToInt32($hex.Substring(2,2), 16)
    $b = [Convert]::ToInt32($hex.Substring(4,2), 16)
    return [System.Drawing.Color]::FromArgb($alpha, $r, $g, $b)
}

function Draw-RoundedRect($g, $brush, $x, $y, $w, $h, $r = 14) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $d = $r * 2
    $path.AddArc($x, $y, $d, $d, 180, 90)
    $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
    $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
    $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    $g.FillPath($brush, $path)
    $path.Dispose()
}

function Save-PropertyArt {
    param(
        [string]$OutPath,
        [string]$Archetype,
        [int]$Variant = 0,
        [string]$Label = ''
    )

    $w = 1200; $h = 800
    $bmp = New-Object System.Drawing.Bitmap($w, $h)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

    # Varied South Indian sky / ambient palettes per variant
    $skies = @(
        @('#CFE3EE', '#F7EFE1', '#1D4E3E'),
        @('#D7E7D9', '#FAF4E4', '#163B2F'),
        @('#B9D6EB', '#F3E9D2', '#204637'),
        @('#E5D5C5', '#FBF5EA', '#274C3D'),
        @('#C5DCE8', '#E9F1EC', '#13372C'),
        @('#D8CEEA', '#FBEBDC', '#2B3E4C')
    )
    $pal = $skies[$Variant % $skies.Count]
    $skyBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.Point(0, 0)),
        (New-Object System.Drawing.Point(0, 560)),
        (HexColor $pal[0]),
        (HexColor $pal[1])
    )
    $g.FillRectangle($skyBrush, 0, 0, $w, $h)
    $skyBrush.Dispose()

    # Soft sun / warm orb
    $sunX = 160 + (($Variant * 137) % 880)
    $sunY = 110 + (($Variant * 43) % 140)
    $sunBrush = New-Object System.Drawing.SolidBrush((HexColor '#FFF6DC' 185))
    $g.FillEllipse($sunBrush, $sunX, $sunY, 130, 130)
    $sunBrush.Dispose()

    # Distant Deccan / Eastern Ghats rolling hills
    $hillBrush = New-Object System.Drawing.SolidBrush((HexColor $pal[2] 38))
    $hy1 = 440 + ($Variant % 3) * 15
    $hy2 = 430 + ($Variant % 2) * 25
    [System.Drawing.Point[]]$hillPts = @(
        (New-Object System.Drawing.Point 0, 520),
        (New-Object System.Drawing.Point 240, $hy1),
        (New-Object System.Drawing.Point 560, 485),
        (New-Object System.Drawing.Point 890, $hy2),
        (New-Object System.Drawing.Point 1200, 495),
        (New-Object System.Drawing.Point 1200, 800),
        (New-Object System.Drawing.Point 0, 800)
    )
    $g.FillPolygon($hillBrush, $hillPts)
    $hillBrush.Dispose()

    # Ground / lawn / forecourt
    $groundHex = if ($Archetype -in @('plot', 'land', 'farmhouse')) { '#4A7A49' } else { '#546E5A' }
    $groundBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
        (New-Object System.Drawing.Point(0, 520)),
        (New-Object System.Drawing.Point(0, 800)),
        (HexColor $groundHex),
        (HexColor '#1C3629')
    )
    $g.FillRectangle($groundBrush, 0, 520, $w, 280)
    $groundBrush.Dispose()

    $cream = New-Object System.Drawing.SolidBrush((HexColor '#FAF7F0'))
    $sand  = New-Object System.Drawing.SolidBrush((HexColor '#EFE7D6'))
    $slate = New-Object System.Drawing.SolidBrush((HexColor '#233630'))
    $gold  = New-Object System.Drawing.SolidBrush((HexColor '#C6A34A'))
    $glass = New-Object System.Drawing.SolidBrush((HexColor '#4B748A' 220))
    $glassHi = New-Object System.Drawing.SolidBrush((HexColor '#A7D3EA' 170))
    $wood  = New-Object System.Drawing.SolidBrush((HexColor '#7D5838'))
    $foliage = New-Object System.Drawing.SolidBrush((HexColor '#2B5B3F'))
    $foliage2 = New-Object System.Drawing.SolidBrush((HexColor '#3B754E'))

    if ($Archetype -eq 'plot' -or $Archetype -eq 'land') {
        # Plotted land / agricultural farmland perspective
        $fieldBrush = New-Object System.Drawing.SolidBrush((HexColor $(if ($Archetype -eq 'land') { '#689C56' } else { '#78A364' })))
        [System.Drawing.Point[]]$polyField = @(
            (New-Object System.Drawing.Point 120, 520),
            (New-Object System.Drawing.Point 1080, 520),
            (New-Object System.Drawing.Point 1190, 770),
            (New-Object System.Drawing.Point 10, 770)
        )
        $g.FillPolygon($fieldBrush, $polyField)
        $fieldBrush.Dispose()

        $pen = New-Object System.Drawing.Pen((HexColor '#FAF7F0' 190), 4)
        for ($i = 1; $i -le 4; $i++) {
            $xTop = 200 + $i * 170
            $xBot = 100 + $i * 220
            $g.DrawLine($pen, $xTop, 525, $xBot, 760)
        }
        $g.DrawLine($pen, 65, 625, 1135, 625)
        $pen.Dispose()

        # Corner plot boundary markers / avenue trees
        $pillarLocs = @(210, 420, 780, 990)
        foreach ($px in $pillarLocs) {
            $g.FillRectangle($cream, $px, 505, 14, 34)
            $g.FillRectangle($gold, $px - 2, 501, 18, 6)
        }
        foreach ($tx in @(95, 155, 1020, 1085, 310 + ($Variant % 3)*60)) {
            $g.FillRectangle($wood, $tx + 18, 468, 10, 62)
            $g.FillEllipse($foliage, $tx - 6, 405, 58, 72)
            $g.FillEllipse($foliage2, $tx + 6, 392, 44, 52)
        }
        if ($Archetype -eq 'land') {
            # Irrigation furrow stripes & distant farmhouse pavilion
            $g.FillRectangle($sand, 830, 470, 95, 52)
            $g.FillRectangle($gold, 822, 462, 112, 10)
        }
    }
    elseif ($Archetype -eq 'commercial' -or $Archetype -eq 'hotel') {
        # Multi-storey commercial glass tower or luxury resort hotel
        $towerX = 220 + (($Variant % 3) * 40)
        $towerW = if ($Archetype -eq 'hotel') { 760 } else { 580 }
        $towerY = if ($Archetype -eq 'hotel') { 255 } else { 150 }
        $towerH = 540 - $towerY

        $g.FillRectangle($slate, $towerX, $towerY, $towerW, $towerH)
        $g.FillRectangle($cream, $towerX - 10, $towerY - 10, $towerW + 20, 18)
        $g.FillRectangle($gold, $towerX, $towerY + 12, $towerW, 8)

        $cols = if ($Archetype -eq 'hotel') { 8 } else { 6 }
        $rows = if ($Archetype -eq 'hotel') { 4 } else { 6 }
        $padX = 34; $padY = 36
        $cellW = [int](($towerW - $padX * 2) / $cols)
        $cellH = [int](($towerH - $padY * 2) / $rows)
        for ($r = 0; $r -lt $rows; $r++) {
            for ($c = 0; $c -lt $cols; $c++) {
                $wx = $towerX + $padX + $c * $cellW + 6
                $wy = $towerY + $padY + $r * $cellH + 6
                $g.FillRectangle($glass, $wx, $wy, $cellW - 14, $cellH - 14)
                $g.FillRectangle($glassHi, $wx + 4, $wy + 4, [int](($cellW - 14) * 0.4), $cellH - 24)
            }
        }
        # Grand lobby canopy / pool apron
        $g.FillRectangle($sand, $towerX - 30, 510, $towerW + 60, 42)
        $g.FillRectangle($gold, $towerX + ($towerW / 2) - 85, 488, 170, 14)
        if ($Archetype -eq 'hotel') {
            $pool = New-Object System.Drawing.SolidBrush((HexColor '#4AA3BA'))
            Draw-RoundedRect $g $pool 280 578 640 92 24
            $pool.Dispose()
        }
    }
    elseif ($Archetype -eq 'apartment' -or $Archetype -eq 'penthouse') {
        # Modern residential mid-rise apartment complex
        $bX = 240; $bW = 720; $bY = 175; $bH = 365
        $g.FillRectangle($cream, $bX, $bY, $bW, $bH)
        $g.FillRectangle($sand, $bX + $bW - 190, $bY + 25, 190, $bH - 25)
        $g.FillRectangle($slate, $bX - 14, $bY - 14, $bW + 28, 22)
        if ($Archetype -eq 'penthouse') {
            $g.FillRectangle($gold, $bX + 60, $bY - 46, $bW - 120, 32)
            $g.FillRectangle($glass, $bX + 95, $bY - 40, $bW - 190, 22)
        }
        for ($fl = 0; $fl -lt 4; $fl++) {
            $fy = $bY + 34 + $fl * 78
            for ($un = 0; $un -lt 4; $un++) {
                $ux = $bX + 42 + $un * 165
                $g.FillRectangle($glass, $ux, $fy, 120, 50)
                $g.FillRectangle($wood, $ux - 6, $fy + 42, 132, 10)
            }
        }
        # Trees flanking entrance
        foreach ($tx in @(130, 195, 1005, 1065)) {
            $g.FillRectangle($wood, $tx + 14, 465, 10, 75)
            $g.FillEllipse($foliage, $tx - 8, 395, 56, 80)
        }
    }
    elseif ($Archetype -eq 'interior') {
        # Modern warm architectural interior room
        $wallBrush = New-Object System.Drawing.SolidBrush((HexColor '#F5F0E6'))
        $g.FillRectangle($wallBrush, 0, 0, $w, 600)
        $wallBrush.Dispose()
        $floorBrush = New-Object System.Drawing.SolidBrush((HexColor '#C8AD88'))
        $g.FillRectangle($floorBrush, 0, 560, $w, 240)
        $floorBrush.Dispose()
        # Wide panoramic window framing green trees
        $g.FillRectangle($slate, 240, 95, 720, 380)
        $g.FillRectangle($glassHi, 256, 110, 688, 350)
        $g.FillEllipse($foliage2, 310, 250, 240, 210)
        $g.FillEllipse($foliage, 680, 230, 220, 230)
        # Sofa / bed silhouette & accent rug
        $rug = New-Object System.Drawing.SolidBrush((HexColor '#DED5C5'))
        Draw-RoundedRect $g $rug 220 600 760 120 20
        $rug.Dispose()
        Draw-RoundedRect $g $slate 320 490 560 115 20
        Draw-RoundedRect $g $gold 345 470 510 42 12
    }
    else {
        # Luxury villa, independent house, duplex, or farmhouse
        $mainW = 680; $mainX = 260
        $mainY = if ($Archetype -eq 'house') { 320 } else { 275 }
        $mainH = 545 - $mainY
        $g.FillRectangle($cream, $mainX, $mainY, $mainW, $mainH)
        $g.FillRectangle($sand, $mainX + 380, $mainY - 35, 300, $mainH + 35)
        # Sloped roof or cantilever gold trim
        if ($Archetype -eq 'farmhouse' -or $Archetype -eq 'house') {
            $rx1 = $mainX - 35
            $rx2 = $mainX + $mainW + 35
            $ryTop = $mainY - 88
            [System.Drawing.Point[]]$roofPts = @(
                (New-Object System.Drawing.Point $rx1, $mainY),
                (New-Object System.Drawing.Point 600, $ryTop),
                (New-Object System.Drawing.Point $rx2, $mainY)
            )
            $g.FillPolygon($slate, $roofPts)
        } else {
            $g.FillRectangle($slate, $mainX - 24, $mainY - 22, $mainW + 48, 26)
            $g.FillRectangle($gold, $mainX + 365, $mainY - 54, 330, 18)
        }
        # Large architectural glass doors & timber louvers
        $g.FillRectangle($glass, $mainX + 42, $mainY + 45, 290, 155)
        $g.FillRectangle($glassHi, $mainX + 54, $mainY + 54, 110, 135)
        $g.FillRectangle($wood, $mainX + 410, $mainY + 45, 115, 195)
        $g.FillRectangle($glass, $mainX + 550, $mainY + 45, 95, 145)
        # Courtyard walkway & optional villa plunge pool
        Draw-RoundedRect $g $sand 450 545 280 215 10
        if ($Archetype -eq 'villa') {
            $pool = New-Object System.Drawing.SolidBrush((HexColor '#4AA3BA'))
            Draw-RoundedRect $g $pool 150 590 270 110 18
            $pool.Dispose()
        }
        foreach ($tx in @(110, 180, 995, 1065)) {
            $g.FillRectangle($wood, $tx + 14, 465, 10, 75)
            $g.FillEllipse($foliage, $tx - 10, 390, 58, 86)
            $g.FillEllipse($foliage2, $tx + 6, 378, 42, 60)
        }
    }

    # Subtle lower vignette & minimalist editorial plaque if Label passed
    if ($Label) {
        $tagBg = New-Object System.Drawing.SolidBrush((HexColor '#103A2E' 210))
        Draw-RoundedRect $g $tagBg 40 712 430 52 10
        $tagBg.Dispose()
        $font = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
        $g.DrawString($Label, $font, $cream, 60, 725)
        $font.Dispose()
    }

    $cream.Dispose(); $sand.Dispose(); $slate.Dispose(); $gold.Dispose()
    $glass.Dispose(); $glassHi.Dispose(); $wood.Dispose(); $foliage.Dispose(); $foliage2.Dispose()
    $g.Dispose()

    $bmp.Save($OutPath, [System.Drawing.Imaging.ImageFormat]::Jpeg)
    $bmp.Dispose()
}

$slots = @(
    @{ folder='korasavada'; city='Korasavada / Srikakulam'; types=@('house','plot','apartment','land') },
    @{ folder='vijayawada'; city='Vijayawada'; types=@('villa','apartment','apartment','commercial') },
    @{ folder='visakhapatnam'; city='Visakhapatnam'; types=@('penthouse','apartment','apartment','house') },
    @{ folder='guntur'; city='Guntur'; types=@('house','apartment','commercial','apartment') },
    @{ folder='tirupati'; city='Tirupati'; types=@('villa','hotel','apartment','farmhouse') },
    @{ folder='nellore'; city='Nellore'; types=@('house','apartment','plot','apartment') },
    @{ folder='kurnool'; city='Kurnool'; types=@('plot','house','commercial','apartment') },
    @{ folder='rajahmundry'; city='Rajahmundry'; types=@('farmhouse','apartment','land','apartment') },
    @{ folder='kakinada'; city='Kakinada'; types=@('villa','commercial','apartment','apartment') },
    @{ folder='amaravati'; city='Amaravati'; types=@('plot','apartment','house','apartment') },
    @{ folder='anantapur'; city='Anantapur'; types=@('apartment','land','apartment','house') },
    @{ folder='hyderabad'; city='Hyderabad'; types=@('villa','penthouse','apartment','apartment') },
    @{ folder='warangal'; city='Warangal'; types=@('house','apartment','plot','commercial') },
    @{ folder='karimnagar'; city='Karimnagar'; types=@('house','apartment','farmhouse','apartment') },
    @{ folder='nizamabad'; city='Nizamabad'; types=@('commercial','house','apartment','apartment') },
    @{ folder='khammam'; city='Khammam'; types=@('house','plot','apartment','apartment') },
    @{ folder='nalgonda'; city='Nalgonda'; types=@('house','land','plot','commercial') },
    @{ folder='mahbubnagar'; city='Mahbubnagar'; types=@('plot','house','apartment','apartment') },
    @{ folder='siddipet'; city='Siddipet'; types=@('villa','house','land','apartment') },
    @{ folder='bengaluru'; city='Bengaluru'; types=@('villa','apartment','hotel','apartment') },
    @{ folder='chennai'; city='Chennai'; types=@('house','apartment','villa','apartment') }
)

$v = 0
foreach ($s in $slots) {
    $dir = Join-Path $baseDir $s.folder
    New-Item -ItemType Directory -Force -Path $dir | Out-Null
    for ($i = 0; $i -lt 4; $i++) {
        $v++
        $out = Join-Path $dir ("property-" + ($i + 1) + ".jpg")
        $arch = $s.types[$i]
        Save-PropertyArt -OutPath $out -Archetype $arch -Variant $v -Label ($s.city + " • Property " + ($i + 1))
    }
}

$galItems = @(
    @('living-1.jpg', 'interior', 1, 'Living Room Suite'),
    @('living-2.jpg', 'interior', 2, 'Lounge & Seating Area'),
    @('bedroom-1.jpg', 'interior', 3, 'Primary Bedroom'),
    @('bedroom-2.jpg', 'interior', 4, 'Guest Bedroom'),
    @('kitchen-1.jpg', 'interior', 5, 'Modular Kitchen'),
    @('dining-1.jpg', 'interior', 0, 'Family Dining Area'),
    @('bath-1.jpg', 'interior', 2, 'Modern Bathroom'),
    @('balcony-1.jpg', 'apartment', 1, 'Balcony & Facade View'),
    @('garden-1.jpg', 'farmhouse', 3, 'Landscaped Courtyard'),
    @('pool-1.jpg', 'villa', 4, 'Pool & Terrace Deck'),
    @('plot-road.jpg', 'plot', 2, 'Layout Road Access'),
    @('land-aerial.jpg', 'land', 1, 'Green Parcel Surroundings'),
    @('office-1.jpg', 'commercial', 3, 'Commercial Workspace'),
    @('office-2.jpg', 'commercial', 0, 'Lobby & Frontage'),
    @('hotel-lobby.jpg', 'hotel', 1, 'Reception & Hospitality Suite'),
    @('hotel-dining.jpg', 'hotel', 4, 'Banquet & Restaurant Wing')
)
foreach ($gi in $galItems) {
    Save-PropertyArt -OutPath (Join-Path $galleryDir $gi[0]) -Archetype $gi[1] -Variant $gi[2] -Label $gi[3]
}

Save-PropertyArt -OutPath (Join-Path $baseDir 'fallback.jpg') -Archetype 'villa' -Variant 1 -Label 'Arunodaya Luxury Real Estate'
Save-PropertyArt -OutPath (Join-Path $baseDir 'hero-showcase.jpg') -Archetype 'villa' -Variant 2 -Label ''

Write-Host "Generated 84 destination property JPEGs + 16 gallery JPEGs + fallback + hero in $baseDir"
