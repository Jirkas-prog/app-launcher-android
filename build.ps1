#requires -Version 5.1
<#
.SYNOPSIS
Build Rozcestnik on Windows with Android SDK Platform 34 and Build Tools 34.0.0.
.DESCRIPTION
Supply the SDK root, the JDK 8 bin directory and a Java 17 executable.
An unsigned build needs no signing files. To sign, supply an external keystore,
its alias and a separate password file. If the private key has a different
password, also supply KeyPassFile. Each password must be on the first line
of its file. Keep all signing files outside this checkout.
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string] $Sdk,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string] $Jdk8Bin,
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string] $Java17,
    [string] $Keystore,
    [string] $KeyAlias,
    [string] $StorePassFile,
    [string] $KeyPassFile,
    [switch] $NativeOnly
)
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Invoke-AndroidTool {
    param([string] $Tool, [string[]] $ToolArgs)
    & $Tool @ToolArgs
    if ($LASTEXITCODE -ne 0) {
        throw "$(Split-Path -Leaf $Tool) exited with code $LASTEXITCODE."
    }
}

function Get-RequiredFile {
    param([string] $Path)
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
        throw "Required file not found: $Path"
    }
    return (Get-Item -LiteralPath $Path).FullName
}

function Get-ExternalFile {
    param([string] $Path)
    $item = Get-Item -LiteralPath $Path
    if ($item.PSIsContainer -or $item.Length -eq 0 -or
        $item.FullName.StartsWith($PSScriptRoot + '\', [StringComparison]::OrdinalIgnoreCase) -or
        ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw 'Signing inputs must be nonempty, regular files outside the source directory.'
    }
    return $item.FullName
}

$sign = $PSBoundParameters.ContainsKey('Keystore') -or $PSBoundParameters.ContainsKey('KeyAlias') -or
        $PSBoundParameters.ContainsKey('StorePassFile') -or $PSBoundParameters.ContainsKey('KeyPassFile')
if ($sign) {
    if ($NativeOnly) { throw 'A native-only test package cannot be signed.' }
    if ([string]::IsNullOrWhiteSpace($Keystore) -or [string]::IsNullOrWhiteSpace($KeyAlias) -or
        [string]::IsNullOrWhiteSpace($StorePassFile)) {
        throw 'Signing requires Keystore, KeyAlias and StorePassFile.'
    }
    $Keystore = Get-ExternalFile $Keystore
    $StorePassFile = Get-ExternalFile $StorePassFile
    if ($PSBoundParameters.ContainsKey('KeyPassFile')) {
        $KeyPassFile = Get-ExternalFile $KeyPassFile
    }
    if ($Keystore -eq $StorePassFile -or $Keystore -eq $KeyPassFile) {
        throw 'A password file must be separate from the keystore.'
    }
}

$tools = Join-Path $Sdk 'build-tools\34.0.0'
$androidJar = Get-RequiredFile (Join-Path $Sdk 'platforms\android-34\android.jar')
$aapt = Get-RequiredFile (Join-Path $tools 'aapt2.exe')
$zipalign = Get-RequiredFile (Join-Path $tools 'zipalign.exe')
$d8 = Get-RequiredFile (Join-Path $tools 'lib\d8.jar')
$javac = Get-RequiredFile (Join-Path $Jdk8Bin 'javac.exe')
$jar = Get-RequiredFile (Join-Path $Jdk8Bin 'jar.exe')
$Java17 = Get-RequiredFile $Java17
if ($sign) { $signer = Get-RequiredFile (Join-Path $tools 'lib\apksigner.jar') }

$main = Join-Path $PSScriptRoot 'app\src\main'
$manifest = Get-RequiredFile (Join-Path $main 'AndroidManifest.xml')
[xml] $xml = [IO.File]::ReadAllText($manifest)
$version = $xml.DocumentElement.GetAttribute('versionName', 'http://schemas.android.com/apk/res/android')
if ($version -notmatch '^\d+\.\d+(\.\d+)?$' -or
    $xml.DocumentElement.GetAttribute('package') -ne 'cz.jiric.rozcestnik') {
    throw 'Unexpected application ID or version name in AndroidManifest.xml.'
}
$variant = if ($NativeOnly) { 'native-test-unsigned' } elseif ($sign) { 'signed' } else { 'unsigned' }
$out = Join-Path $PSScriptRoot 'out'
$null = [IO.Directory]::CreateDirectory($out)
if ((Get-Item -LiteralPath $out).Attributes -band [IO.FileAttributes]::ReparsePoint) {
    throw 'The output directory must not be a link.'
}
$workName = 'work-' + [Guid]::NewGuid().ToString('N')
$work = Join-Path $out $workName
$null = New-Item -ItemType Directory -Path $work
$destination = Join-Path $out "Rozcestnik-$version-$variant.apk"
try {
    $assets = Join-Path $work 'assets'
    $generated = Join-Path $work 'generated'
    $classes = Join-Path $work 'classes'
    $dex = Join-Path $work 'dex'
    foreach ($directory in @($assets, $generated, $classes, $dex)) {
        $null = [IO.Directory]::CreateDirectory($directory)
    }
    # Package only the three local resources that the WebView can serve.
    if (-not $NativeOnly) {
        foreach ($name in @('index.html', 'app.js', 'styles.css')) {
            $inputFile = Get-RequiredFile (Join-Path $main "assets\$name")
            if ((Get-Item -LiteralPath $inputFile).Length -eq 0) { throw "Empty asset: $name" }
            Copy-Item -LiteralPath $inputFile -Destination $assets
        }
    }

    $resources = Join-Path $work 'resources.zip'
    $base = Join-Path $work 'package.apk'
    $classesJar = Join-Path $work 'classes.jar'
    $aligned = Join-Path $work 'aligned.apk'
    Invoke-AndroidTool $aapt @('compile', '--dir', (Join-Path $main 'res'), '-o', $resources)
    Invoke-AndroidTool $aapt @('link', '-o', $base, '-I', $androidJar, '--manifest', $manifest,
        '--java', $generated, '-A', $assets, $resources)
    $sources = @(Get-ChildItem -LiteralPath @((Join-Path $main 'java'), $generated) -Recurse -File -Filter '*.java' |
        Sort-Object FullName | Select-Object -ExpandProperty FullName)
    Invoke-AndroidTool $javac (@('-encoding', 'UTF-8', '-source', '8', '-target', '8', '-proc:none',
        '-classpath', $androidJar, '-d', $classes) + $sources)
    Invoke-AndroidTool $jar @('cf', $classesJar, '-C', $classes, '.')
    Invoke-AndroidTool $Java17 @('-cp', $d8, 'com.android.tools.r8.D8', '--release', '--min-api', '26',
        '--lib', $androidJar, '--output', $dex, $classesJar)
    $dexFiles = @(Get-ChildItem -LiteralPath $dex -File -Filter '*.dex')
    if ($dexFiles.Count -ne 1 -or $dexFiles[0].Name -ne 'classes.dex') { throw 'Expected one classes.dex.' }
    Invoke-AndroidTool $jar @('uf', $base, '-C', $dex, 'classes.dex')
    Invoke-AndroidTool $zipalign @('4', $base, $aligned)

    $result = $aligned
    if ($sign) {
        $result = Join-Path $work 'signed.apk'
        $signArgs = @('-jar', $signer, 'sign', '--ks', $Keystore, '--ks-key-alias', $KeyAlias,
            '--ks-pass', "file:$StorePassFile")
        if ($KeyPassFile -and ($KeyPassFile -ne $StorePassFile)) {
            $signArgs += @('--key-pass', "file:$KeyPassFile")
        }
        Invoke-AndroidTool $Java17 ($signArgs + @('--v4-signing-enabled', 'false', '--out', $result, $aligned))
        Invoke-AndroidTool $Java17 @('-jar', $signer, 'verify', '--verbose', $result)
    }
    Invoke-AndroidTool $zipalign @('-c', '4', $result)
    # Only replace an earlier build after all tools and verifications succeeded.
    if (Test-Path -LiteralPath $destination) {
        $previous = Get-Item -LiteralPath $destination
        if ($previous.PSIsContainer -or ($previous.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            throw 'The output APK path must be a regular file.'
        }
        [IO.File]::Replace($result, $destination, (Join-Path $work 'previous.apk'))
    } else {
        [IO.File]::Move($result, $destination)
    }
    Get-FileHash -LiteralPath $destination -Algorithm SHA256
} finally {
    # Only clean the fresh, private build directory created by this invocation.
    $scratch = Get-Item -LiteralPath $work
    if ($scratch.Parent.FullName -ne $out -or $scratch.Name -ne $workName -or
        ($scratch.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw 'Unexpected scratch directory. Automatic cleanup was skipped.'
    }
    Remove-Item -LiteralPath $scratch.FullName -Recurse -Force
}
