# Empaqueta una compilación existente y el código necesario para reproducirla.
[CmdletBinding()]
param()

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$projectRoot = Split-Path -Parent $PSScriptRoot
$distRoot = Join-Path $projectRoot 'frontend/dist'
$outputRoot = Join-Path $projectRoot 'output/entrega'
$package = Get-Content -LiteralPath (Join-Path $projectRoot 'frontend/package.json') -Raw | ConvertFrom-Json
$version = $package.version
if ($version -notmatch '^\d+\.\d+\.\d+(?:[-+][\w.-]+)*$') {
    throw 'La versión de frontend/package.json no es válida para nombrar la entrega.'
}
if (-not (Test-Path -LiteralPath (Join-Path $distRoot 'index.html') -PathType Leaf)) {
    throw 'Falta frontend/dist/index.html. Ejecutá npm run build desde frontend/ antes de empaquetar.'
}

function Get-ReleaseFiles {
    param([string]$Directory, [string[]]$Extensions)

    if (-not (Test-Path -LiteralPath $Directory -PathType Container)) { return }
    Get-ChildItem -LiteralPath $Directory -Recurse -File -Force | Where-Object {
        $relative = $_.FullName.Substring($Directory.Length + 1).Replace('\', '/')
        $_.Extension -in $Extensions -and
            -not ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) -and
            $relative -notmatch '(^|/)(\.[^/]+|node_modules|dist|test-results|playwright-report|coverage|cache|tmp)(/|$)' -and
            $_.BaseName -notmatch '(^|[._-])(credentials?|secrets?|tokens?)([._-]|$)'
    }
}

function New-ReleaseArchive {
    param([string]$Path, [string]$Base, [IO.FileInfo[]]$Files, [string[]]$RequiredEntries)

    $archive = [IO.Compression.ZipFile]::Open($Path, [IO.Compression.ZipArchiveMode]::Create)
    try {
        foreach ($file in ($Files | Sort-Object FullName -Unique)) {
            $entryName = $file.FullName.Substring($Base.Length + 1).Replace('\', '/')
            [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
                $archive, $file.FullName, $entryName, [IO.Compression.CompressionLevel]::Optimal
            )
        }
    } finally {
        $archive.Dispose()
    }

    $archive = [IO.Compression.ZipFile]::OpenRead($Path)
    try {
        foreach ($entryName in $RequiredEntries) {
            $entry = $archive.GetEntry($entryName)
            if ($null -eq $entry -or $entry.Length -eq 0) {
                throw "El ZIP no contiene la entrada obligatoria: $entryName"
            }
        }
    } finally {
        $archive.Dispose()
    }
}

$requiredSource = @(
    'README.md', '.gitignore', 'scripts/package-release.ps1',
    'frontend/index.html', 'frontend/package.json', 'frontend/package-lock.json',
    'frontend/vite.config.js', 'frontend/vitest.config.js', 'frontend/playwright.config.js',
    'frontend/src/App.vue', 'frontend/src/main.js', 'frontend/tests/e2e/home.spec.js',
    'docs/07-resultados-pruebas-frontend.md', 'docs/09-entrega-frontend.md',
    'analisis-myweather/informe-ingenieria-inversa.md',
    'analisis-myweather/MyWeather/src/edu/myweather/monolitic/Main.java'
)
$sourceFiles = @(
    foreach ($path in $requiredSource) {
        Get-Item -LiteralPath (Join-Path $projectRoot $path) -Force
    }
    Get-ReleaseFiles (Join-Path $projectRoot 'frontend/src') @('.js', '.vue', '.css', '.png', '.webp', '.svg')
    Get-ReleaseFiles (Join-Path $projectRoot 'frontend/tests') @('.js', '.json')
    Get-ReleaseFiles (Join-Path $projectRoot 'frontend/scripts') @('.js')
    Get-ReleaseFiles (Join-Path $projectRoot 'frontend/public') @('.png', '.webp', '.svg', '.ico', '.txt')
    Get-ReleaseFiles (Join-Path $projectRoot 'docs') @('.md', '.png', '.webp', '.jpg', '.jpeg', '.svg')
    Get-ReleaseFiles (Join-Path $projectRoot 'analisis-myweather/MyWeather/src') @('.java')
    Get-ReleaseFiles (Join-Path $projectRoot 'analisis-myweather/MyWeather/jars') @('.jar')
    Get-ReleaseFiles (Join-Path $projectRoot 'analisis-myweather/MyWeather/.settings') @('.prefs')
    foreach ($path in @('analisis-myweather/MyWeather/.classpath', 'analisis-myweather/MyWeather/.project')) {
        Get-Item -LiteralPath (Join-Path $projectRoot $path) -Force
    }
)

$siteFiles = @(Get-ReleaseFiles $distRoot @('.html', '.js', '.css', '.md', '.png', '.webp', '.svg', '.ico', '.txt', '.woff2'))
if (-not ($siteFiles | Where-Object Extension -eq '.js') -or -not ($siteFiles | Where-Object Extension -eq '.css')) {
    throw 'La compilación debe contener JavaScript y CSS para empaquetar el sitio.'
}

[void][IO.Directory]::CreateDirectory($outputRoot)
$siteName = "myweather-$version-sitio.zip"
$sourceName = "myweather-$version-entrega.zip"
$names = @($siteName, $sourceName, 'SHA256SUMS.txt')
$temporary = @{}
foreach ($name in $names) {
    $temporary[$name] = Join-Path $outputRoot ('.' + [Guid]::NewGuid().ToString('N') + '.tmp')
}

try {
    New-ReleaseArchive $temporary[$siteName] $distRoot $siteFiles @('index.html', 'licencias-dependencias.md')
    New-ReleaseArchive $temporary[$sourceName] $projectRoot $sourceFiles $requiredSource

    $checksums = foreach ($name in @($siteName, $sourceName)) {
        $hash = (Get-FileHash -LiteralPath $temporary[$name] -Algorithm SHA256).Hash.ToLowerInvariant()
        "$hash  $name"
    }
    [IO.File]::WriteAllLines($temporary['SHA256SUMS.txt'], [string[]]$checksums, [Text.Encoding]::ASCII)

    foreach ($name in $names) {
        $destination = Join-Path $outputRoot $name
        Move-Item -LiteralPath $temporary[$name] -Destination $destination -Force
        Write-Output $destination
    }
} finally {
    foreach ($path in $temporary.Values) {
        if (Test-Path -LiteralPath $path -PathType Leaf) { Remove-Item -LiteralPath $path -Force }
    }
}
