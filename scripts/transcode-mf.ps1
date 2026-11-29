param(
  [Parameter(Mandatory)] [string] $In,
  [Parameter(Mandatory)] [string] $Out,
  [int] $Width = 1920,
  [int] $Height = 1080,
  [int] $BitrateKbps = 7000,
  [int] $FpsNum = 30,
  [int] $FpsDen = 1,
  [double] $StartSec = 0,
  [double] $DurationSec = 0
)
# H.264 MP4 encode with the encoder built into Windows (Media Foundation, through
# WinRT's MediaTranscoder), so nothing has to be installed. Video only, no audio
# track. Called by scripts/build-videos.mjs for clips that need re-encoding.
#
# Measured behaviour worth knowing: TrimStopTime is the stop position from the
# start of the source (not an amount cut from the end), and the HD1080p profile
# defaults to 30 fps, so the source frame rate is passed in explicitly.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime

$extensions = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asTaskOp = ($extensions | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
  })[0]
$asTaskActProg = ($extensions | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1'
  })[0]
function Wait-Operation($op, [Type] $t) {
  $task = $asTaskOp.MakeGenericMethod($t).Invoke($null, @($op)); $task.Wait(-1) | Out-Null; $task.Result
}
function Wait-ActionWithProgress($op, [Type] $p) {
  $task = $asTaskActProg.MakeGenericMethod($p).Invoke($null, @($op)); $task.Wait(-1) | Out-Null
}

[void][Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Storage.StorageFolder, Windows.Storage, ContentType = WindowsRuntime]
[void][Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime]
[void][Windows.Media.Transcoding.PrepareTranscodeResult, Windows.Media.Transcoding, ContentType = WindowsRuntime]
[void][Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]

$inPath = (Resolve-Path $In).Path
$outFull = [System.IO.Path]::GetFullPath($Out)
$outDir = [System.IO.Path]::GetDirectoryName($outFull)
$outName = [System.IO.Path]::GetFileName($outFull)

$src = Wait-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($inPath)) ([Windows.Storage.StorageFile])
$folder = Wait-Operation ([Windows.Storage.StorageFolder]::GetFolderFromPathAsync($outDir)) ([Windows.Storage.StorageFolder])
$dst = Wait-Operation ($folder.CreateFileAsync($outName, [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])

$profile = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp4([Windows.Media.MediaProperties.VideoEncodingQuality]::HD1080p)
$profile.Audio = $null
$profile.Video.Width = [uint32]$Width
$profile.Video.Height = [uint32]$Height
$profile.Video.Bitrate = [uint32]($BitrateKbps * 1000)
$profile.Video.FrameRate.Numerator = [uint32]$FpsNum
$profile.Video.FrameRate.Denominator = [uint32]$FpsDen

$transcoder = New-Object Windows.Media.Transcoding.MediaTranscoder
$transcoder.HardwareAccelerationEnabled = $true
# Highest-quality scaler for the 4K-to-1080p downscale
$transcoder.VideoProcessingAlgorithm = [Windows.Media.Transcoding.MediaVideoProcessingAlgorithm]::MrfCrf444
if ($StartSec -gt 0) { $transcoder.TrimStartTime = [TimeSpan]::FromSeconds($StartSec) }
if ($DurationSec -gt 0) { $transcoder.TrimStopTime = [TimeSpan]::FromSeconds($StartSec + $DurationSec) }

$prep = Wait-Operation ($transcoder.PrepareFileTranscodeAsync($src, $dst, $profile)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (-not $prep.CanTranscode) { throw "Cannot transcode $In : $($prep.FailureReason)" }
Wait-ActionWithProgress ($prep.TranscodeAsync()) ([double])
