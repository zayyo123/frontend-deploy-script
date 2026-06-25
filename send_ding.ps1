[CmdletBinding()]
param(
  [Parameter(Mandatory = $false)]
  [string]$Content,

  [Parameter(Mandatory = $false)]
  [switch]$Deploy
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

<#
使用前请先按需配置以下环境变量：

必填：
1. DING_WEBHOOK
   填写内容：钉钉机器人 Webhook 地址
2. DING_SECRET
   填写内容：钉钉机器人加签 Secret
3. DEPLOY_SERVER
   填写内容：部署服务器，格式示例 user@host
4. DEPLOY_BASE
   填写内容：服务器上的部署根目录，脚本会在该目录下维护 dist 和 backups

常用可选：
1. DEPLOY_BRANCH
   填写内容：默认部署分支名称，如 sit / test / main
2. DEPLOY_ENV_NAME
   填写内容：通知里展示的环境名称，如 测试环境 / 预发布环境
3. DEPLOY_BUILD_SCRIPT
   填写内容：package.json 中的打包命令名，如 build:stage / build:prod
4. DEPLOY_KEEP_BACKUPS
   填写内容：保留的历史备份数量，默认 3
5. DEPLOY_HEALTHCHECK_URL
   填写内容：部署完成后的健康检查地址，可不填
6. DING_PROFILE
   填写内容：消息通知配置名称；默认读取 default，也支持自定义 profile

自定义多套钉钉配置时，请额外设置：
- DING_WEBHOOK_<PROFILE>
- DING_SECRET_<PROFILE>
例如 profile 为 TEST，则变量名为 DING_WEBHOOK_TEST / DING_SECRET_TEST

示例：
PowerShell 中临时设置：
$env:DING_WEBHOOK = "请填写你的钉钉机器人 Webhook"
$env:DING_SECRET = "请填写你的钉钉机器人 Secret"
$env:DEPLOY_SERVER = "请填写部署服务器，例如 deploy@192.168.1.10"
$env:DEPLOY_BASE = "请填写部署目录，例如 /data/www/project-ui"
$env:DEPLOY_BUILD_SCRIPT = "build:stage"

执行通知：
.\send_ding.ps1 -Content "测试消息"

执行部署：
.\send_ding.ps1 -Deploy
#>

# DingTalk is HTTPS; older .NET defaults may need TLS 1.2.
[System.Net.ServicePointManager]::SecurityProtocol = [System.Net.SecurityProtocolType]::Tls12

# Console UTF-8 (PS 5.1: save this file as UTF-8 with BOM for Chinese literals).
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8


# =========================
# defaults
# =========================

$ScriptRoot = if ($PSScriptRoot) {
  $PSScriptRoot
}
else {
  Split-Path -Parent $MyInvocation.MyCommand.Path
}

$DefaultBranchName = "sit"
$DefaultEnvName = "请填写环境名称"
$DefaultBuildScript = "build:stage"
$DefaultKeepBackups = 3
$DefaultDingTimeoutMs = 15000
$DefaultConnectTimeoutSec = 10
$DefaultHealthcheckTimeoutSec = 15
$DefaultDingProfile = "default"
$DefaultDeployServer = "请填写部署服务器，例如 deploy@192.168.1.10"
$DefaultDeployBase = "请填写服务器部署目录，例如 /data/www/project-ui"
$DefaultSshExe = "C:\Windows\System32\OpenSSH\ssh.exe"
$DefaultScpExe = "C:\Windows\System32\OpenSSH\scp.exe"
$EmbeddedDingProfiles = @{
  "default" = @{
    Webhook = "请填写 default 通知机器人的 Webhook 地址"
    Secret  = "请填写 default 通知机器人的加签 Secret"
  }
  "test" = @{
    Webhook = "如果你有测试环境通知群，请在这里填写 test 机器人的 Webhook；没有可删除此配置"
    Secret  = "如果你有测试环境通知群，请在这里填写 test 机器人的 Secret；没有可删除此配置"
  }
}


# =========================
# helpers
# =========================

function Write-Section {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Name
  )

  Write-Host "===== $Name ====="

}


function Get-EnvValue {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Name,

    [Parameter(Mandatory = $false)]
    [string]$Default = ""
  )

  $value = [Environment]::GetEnvironmentVariable($Name)
  if ([string]::IsNullOrWhiteSpace($value)) {
    return $Default
  }

  return $value.Trim()

}


function Get-RequiredEnvValue {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Name
  )

  $value = Get-EnvValue -Name $Name
  if ([string]::IsNullOrWhiteSpace($value)) {
    throw "Required environment variable '$Name' is not set."
  }

  return $value

}


function Get-BoolEnvValue {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Name,

    [Parameter(Mandatory = $false)]
    [bool]$Default = $false
  )

  $raw = Get-EnvValue -Name $Name
  if ([string]::IsNullOrWhiteSpace($raw)) {
    return $Default
  }

  switch ($raw.Trim().ToLowerInvariant()) {
    "1" { return $true }
    "true" { return $true }
    "yes" { return $true }
    "y" { return $true }
    "on" { return $true }
    "0" { return $false }
    "false" { return $false }
    "no" { return $false }
    "n" { return $false }
    "off" { return $false }
    default { throw "Environment variable '$Name' must be a boolean-like value, got '$raw'." }
  }

}


function Get-IntEnvValue {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Name,

    [Parameter(Mandatory = $false)]
    [int]$Default
  )

  $raw = Get-EnvValue -Name $Name
  if ([string]::IsNullOrWhiteSpace($raw)) {
    return $Default
  }

  $parsed = 0
  if (-not [int]::TryParse($raw, [ref]$parsed)) {
    throw "Environment variable '$Name' must be an integer, got '$raw'."
  }

  return $parsed

}


function Invoke-NativeCommand {

  param(
    [Parameter(Mandatory = $true)]
    [string]$FilePath,

    [Parameter(Mandatory = $false)]
    [string[]]$Arguments = @(),

    [Parameter(Mandatory = $true)]
    [string]$Context
  )

  & $FilePath @Arguments
  $exitCode = $LASTEXITCODE

  if ($exitCode -ne 0) {
    throw "$Context failed with exit code $exitCode"
  }

}


function Get-NativeCommandOutput {

  param(
    [Parameter(Mandatory = $true)]
    [string]$FilePath,

    [Parameter(Mandatory = $false)]
    [string[]]$Arguments = @()
  )

  $lines = & $FilePath @Arguments 2>$null
  $exitCode = $LASTEXITCODE
  if ($exitCode -ne 0) {
    return $null
  }

  if ($null -eq $lines) {
    return ""
  }

  return ($lines | Out-String).Trim()

}


function Assert-LocalCommand {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Name
  )

  $null = Get-Command -Name $Name -ErrorAction Stop

}


function Resolve-ExecutablePath {

  param(
    [Parameter(Mandatory = $true)]
    [string]$EnvName,

    [Parameter(Mandatory = $true)]
    [string]$DefaultPath,

    [Parameter(Mandatory = $true)]
    [string]$FallbackCommand
  )

  $explicitPath = Get-EnvValue -Name $EnvName
  if (-not [string]::IsNullOrWhiteSpace($explicitPath)) {
    if (-not (Test-Path -LiteralPath $explicitPath -PathType Leaf)) {
      throw "Configured executable for '$EnvName' not found: $explicitPath"
    }

    return $explicitPath
  }

  if (Test-Path -LiteralPath $DefaultPath -PathType Leaf) {
    return $DefaultPath
  }

  $command = Get-Command -Name $FallbackCommand -ErrorAction Stop
  return $command.Source

}


function Resolve-DingProfileName {

  param(
    [Parameter(Mandatory = $false)]
    [switch]$ForDingOnly
  )

  $explicitProfile = Get-EnvValue -Name "DING_PROFILE"
  if (-not [string]::IsNullOrWhiteSpace($explicitProfile)) {
    return $explicitProfile.Trim().ToLowerInvariant()
  }

  return $DefaultDingProfile

}


function Get-DingProfileConfig {

  param(
    [Parameter(Mandatory = $true)]
    [string]$ProfileName
  )

  $normalizedProfile = $ProfileName.Trim().ToLowerInvariant()
  $secretEnvName = if ($normalizedProfile -eq $DefaultDingProfile) {
    "DING_SECRET"
  }
  else {
    "DING_SECRET_{0}" -f $normalizedProfile.ToUpperInvariant()
  }

  $webhookEnvName = if ($normalizedProfile -eq $DefaultDingProfile) {
    "DING_WEBHOOK"
  }
  else {
    "DING_WEBHOOK_{0}" -f $normalizedProfile.ToUpperInvariant()
  }

  $embeddedProfile = $EmbeddedDingProfiles[$normalizedProfile]
  $webhookDefault = if ($null -ne $embeddedProfile) { $embeddedProfile.Webhook } else { "" }
  $secretDefault = if ($null -ne $embeddedProfile) { $embeddedProfile.Secret } else { "" }

  $webhook = Get-EnvValue -Name $webhookEnvName -Default $webhookDefault
  $secret = Get-EnvValue -Name $secretEnvName -Default $secretDefault

  if ($normalizedProfile -eq $DefaultDingProfile) {
    if ([string]::IsNullOrWhiteSpace($webhook)) {
      $webhook = Get-EnvValue -Name "DING_WEBHOOK" -Default $webhookDefault
    }

    if ([string]::IsNullOrWhiteSpace($secret)) {
      $secret = Get-EnvValue -Name "DING_SECRET" -Default $secretDefault
    }
  }

  if ([string]::IsNullOrWhiteSpace($webhook) -or [string]::IsNullOrWhiteSpace($secret)) {
    throw "Ding profile '$normalizedProfile' is not configured. Please fill: $webhookEnvName / $secretEnvName"
  }

  return [pscustomobject]@{
    Name    = $normalizedProfile
    Webhook = $webhook
    Secret  = $secret
  }

}


function Get-Config {

  param(
    [Parameter(Mandatory = $false)]
    [switch]$ForDingOnly
  )

  $dingProfile = Get-DingProfileConfig -ProfileName (Resolve-DingProfileName -ForDingOnly:$ForDingOnly)

  $config = [ordered]@{
    DingProfile            = $dingProfile.Name
    DingSecret             = $dingProfile.Secret
    DingWebhook            = $dingProfile.Webhook
    BranchName             = Get-EnvValue -Name "DEPLOY_BRANCH" -Default $DefaultBranchName
    EnvName                = Get-EnvValue -Name "DEPLOY_ENV_NAME" -Default $DefaultEnvName
    DingTimeoutMs          = Get-IntEnvValue -Name "DING_TIMEOUT_MS" -Default $DefaultDingTimeoutMs
    RequireExplicitDeploy  = Get-BoolEnvValue -Name "DEPLOY_REQUIRE_EXPLICIT" -Default $false
  }

  if (-not $ForDingOnly) {
    $config.Server = Get-EnvValue -Name "DEPLOY_SERVER" -Default $DefaultDeployServer
    $config.Base = Get-EnvValue -Name "DEPLOY_BASE" -Default $DefaultDeployBase
    $config.BuildScript = Get-EnvValue -Name "DEPLOY_BUILD_SCRIPT" -Default $DefaultBuildScript
    $config.KeepBackups = Get-IntEnvValue -Name "DEPLOY_KEEP_BACKUPS" -Default $DefaultKeepBackups
    $config.ConnectTimeoutSec = Get-IntEnvValue -Name "DEPLOY_CONNECT_TIMEOUT_SEC" -Default $DefaultConnectTimeoutSec
    $config.HealthcheckUrl = Get-EnvValue -Name "DEPLOY_HEALTHCHECK_URL"
    $config.HealthcheckTimeoutSec = Get-IntEnvValue -Name "DEPLOY_HEALTHCHECK_TIMEOUT_SEC" -Default $DefaultHealthcheckTimeoutSec
    $config.SshExe = Resolve-ExecutablePath -EnvName "DEPLOY_SSH_EXE" -DefaultPath $DefaultSshExe -FallbackCommand "ssh"
    $config.ScpExe = Resolve-ExecutablePath -EnvName "DEPLOY_SCP_EXE" -DefaultPath $DefaultScpExe -FallbackCommand "scp"

    if ([string]::IsNullOrWhiteSpace($config.Server)) {
      throw "Deploy server is empty. Please fill DEPLOY_SERVER, for example: deploy@192.168.1.10"
    }

    if ([string]::IsNullOrWhiteSpace($config.Base)) {
      throw "Deploy base path is empty. Please fill DEPLOY_BASE, for example: /data/www/project-ui"
    }
  }

  return [pscustomobject]$config

}


function Get-GitMetadata {

  $branch = Get-NativeCommandOutput -FilePath "git" -Arguments @("rev-parse", "--abbrev-ref", "HEAD")
  if ([string]::IsNullOrWhiteSpace($branch)) {
    $branch = $DefaultBranchName
  }

  $commit = Get-NativeCommandOutput -FilePath "git" -Arguments @("rev-parse", "--short", "HEAD")
  if ([string]::IsNullOrWhiteSpace($commit)) {
    $commit = "nogit"
  }

  $branchSafe = ($branch -replace "[^A-Za-z0-9._-]", "_").Trim("_")
  if ([string]::IsNullOrWhiteSpace($branchSafe)) {
    $branchSafe = $DefaultBranchName
  }

  return [pscustomobject]@{
    Branch = $branch
    BranchSafe = $branchSafe
    Commit = $commit
  }

}


function Send-Ding {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Message,

    [Parameter(Mandatory = $true)]
    [psobject]$Config
  )

  $timestamp = [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()
  $stringToSign = "$timestamp`n$($Config.DingSecret)"

  $hmac = [System.Security.Cryptography.HMACSHA256]::new(
    [System.Text.Encoding]::UTF8.GetBytes($Config.DingSecret)
  )

  try {
    $hashBytes = $hmac.ComputeHash(
      [System.Text.Encoding]::UTF8.GetBytes($stringToSign)
    )
  }
  finally {
    $hmac.Dispose()
  }

  $signBase64 = [Convert]::ToBase64String($hashBytes)
  $signEncoded = [System.Uri]::EscapeDataString($signBase64)
  $url = "$($Config.DingWebhook)&timestamp=$timestamp&sign=$signEncoded"

  $payload = @{
    msgtype = "text"
    text    = @{
      content = $Message
    }
  } | ConvertTo-Json -Compress -Depth 5

  $utf8 = New-Object System.Text.UTF8Encoding $false
  $bodyBytes = $utf8.GetBytes($payload)

  $request = [System.Net.HttpWebRequest]::Create($url)
  $request.Method = "POST"
  $request.ContentType = "application/json; charset=utf-8"
  $request.ContentLength = $bodyBytes.Length
  $request.Timeout = $Config.DingTimeoutMs
  $request.ReadWriteTimeout = $Config.DingTimeoutMs

  $reqStream = $request.GetRequestStream()
  try {
    $reqStream.Write($bodyBytes, 0, $bodyBytes.Length)
  }
  finally {
    $reqStream.Close()
  }

  try {
    $response = $request.GetResponse()
  }
  catch [System.Net.WebException] {
    $webEx = $_.Exception
    if ($null -ne $webEx.Response) {
      $reader = New-Object System.IO.StreamReader($webEx.Response.GetResponseStream(), $utf8)
      try {
        $responseText = $reader.ReadToEnd()
      }
      finally {
        $reader.Close()
        $webEx.Response.Close()
      }

      throw "DingTalk HTTP error: $($webEx.Status). Response: $responseText"
    }

    throw
  }

  try {
    $reader = New-Object System.IO.StreamReader($response.GetResponseStream(), $utf8)
    try {
      $responseText = $reader.ReadToEnd()
    }
    finally {
      $reader.Close()
    }
  }
  finally {
    $response.Close()
  }

  Write-Host $responseText
  $result = $responseText | ConvertFrom-Json
  if ($null -ne $result.errcode -and $result.errcode -ne 0) {
    throw "DingTalk API: errcode=$($result.errcode) errmsg=$($result.errmsg)"
  }

}


function Invoke-Step {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Name,

    [Parameter(Mandatory = $true)]
    [scriptblock]$Action
  )

  Write-Section -Name $Name
  & $Action

}


function New-DeployDistZip {

  param(
    [Parameter(Mandatory = $true)]
    [string]$DistPath,

    [Parameter(Mandatory = $true)]
    [string]$ZipPath
  )

  Add-Type -AssemblyName System.IO.Compression
  Add-Type -AssemblyName System.IO.Compression.FileSystem

  $distRoot = [System.IO.Path]::GetFullPath($DistPath).TrimEnd(
    [char][System.IO.Path]::DirectorySeparatorChar,
    [char][System.IO.Path]::AltDirectorySeparatorChar
  )

  $zipStream = [System.IO.File]::Open(
    $ZipPath,
    [System.IO.FileMode]::Create,
    [System.IO.FileAccess]::ReadWrite,
    [System.IO.FileShare]::None
  )

  try {
    $zip = [System.IO.Compression.ZipArchive]::new(
      $zipStream,
      [System.IO.Compression.ZipArchiveMode]::Create
    )

    try {
      $files = Get-ChildItem -LiteralPath $DistPath -Recurse -File -Force

      foreach ($f in $files) {
        $fullNorm = [System.IO.Path]::GetFullPath($f.FullName)
        if (-not $fullNorm.StartsWith($distRoot, [StringComparison]::OrdinalIgnoreCase)) {
          throw "File outside dist: $fullNorm"
        }

        $rel = $fullNorm.Substring($distRoot.Length).TrimStart(
          [char][System.IO.Path]::DirectorySeparatorChar,
          [char][System.IO.Path]::AltDirectorySeparatorChar
        )

        $entryName = $rel.Replace(
          [char][System.IO.Path]::DirectorySeparatorChar,
          "/"
        ).Replace(
          [char][System.IO.Path]::AltDirectorySeparatorChar,
          "/"
        )

        if ([string]::IsNullOrWhiteSpace($entryName)) {
          continue
        }

        [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
          $zip,
          $fullNorm,
          $entryName
        )
      }
    }
    finally {
      $zip.Dispose()
    }
  }
  finally {
    $zipStream.Dispose()
  }

}


function Test-Healthcheck {

  param(
    [Parameter(Mandatory = $true)]
    [string]$Url,

    [Parameter(Mandatory = $true)]
    [int]$TimeoutSec
  )

  $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec $TimeoutSec
  if ($response.StatusCode -lt 200 -or $response.StatusCode -ge 400) {
    throw "Healthcheck returned HTTP $($response.StatusCode)"
  }

}


function Invoke-PreflightChecks {

  param(
    [Parameter(Mandatory = $true)]
    [psobject]$Config
  )

  Assert-LocalCommand -Name "npm"
  if (-not (Test-Path -LiteralPath $Config.SshExe -PathType Leaf)) {
    throw "ssh executable not found: $($Config.SshExe)"
  }

  if (-not (Test-Path -LiteralPath $Config.ScpExe -PathType Leaf)) {
    throw "scp executable not found: $($Config.ScpExe)"
  }

  if (-not (Test-Path -LiteralPath (Join-Path -Path $ScriptRoot -ChildPath "package.json") -PathType Leaf)) {
    throw "package.json not found under $ScriptRoot"
  }

  $sshArgs = @(
    "-o", "BatchMode=yes",
    "-o", "ConnectTimeout=$($Config.ConnectTimeoutSec)",
    $Config.Server,
    "command -v bash >/dev/null 2>&1 && command -v unzip >/dev/null 2>&1 && command -v base64 >/dev/null 2>&1"
  )

  Invoke-NativeCommand -FilePath $Config.SshExe -Arguments $sshArgs -Context "remote preflight check"

}


function Invoke-RemoteDeploy {

  param(
    [Parameter(Mandatory = $true)]
    [psobject]$Config,

    [Parameter(Mandatory = $true)]
    [string]$Version,

    [Parameter(Mandatory = $true)]
    [string]$ZipName
  )

  $utf8 = New-Object System.Text.UTF8Encoding $false
  $baseBase64 = [Convert]::ToBase64String($utf8.GetBytes($Config.Base))
  $versionBase64 = [Convert]::ToBase64String($utf8.GetBytes($Version))
  $zipNameBase64 = [Convert]::ToBase64String($utf8.GetBytes($ZipName))
  $pruneStart = [int]$Config.KeepBackups + 1

  $remote = @'
set -Eeuo pipefail

BASE_PATH=$(printf '%s' '__BASE_B64__' | base64 -d)
VERSION=$(printf '%s' '__VERSION_B64__' | base64 -d)
ZIP_NAME=$(printf '%s' '__ZIP_B64__' | base64 -d)
KEEP_BACKUPS=__KEEP_BACKUPS__

LOCK_DIR="$BASE_PATH/.deploy.lock"
BACKUP_ROOT="$BASE_PATH/backups"
NEW_DIST="$BASE_PATH/.dist.new.$VERSION"
BACKUP_DIR="$BACKUP_ROOT/dist_$VERSION"
ZIP_PATH="$BASE_PATH/$ZIP_NAME"

acquired_lock=0

cleanup() {
  rm -rf "$NEW_DIST" >/dev/null 2>&1 || true
  if [ "$acquired_lock" -eq 1 ]; then
    rmdir "$LOCK_DIR" >/dev/null 2>&1 || true
  fi
}

rollback() {
  if [ ! -e "$BASE_PATH/dist" ] && [ -d "$BACKUP_DIR" ]; then
    mv "$BACKUP_DIR" "$BASE_PATH/dist"
  fi
}

on_error() {
  code=$1
  line=$2
  rollback || true
  echo "remote deploy failed at line $line, exit code $code" >&2
  exit "$code"
}

trap 'on_error $? $LINENO' ERR
trap cleanup EXIT

[ -d "$BASE_PATH" ] || { echo "deploy base not found: $BASE_PATH" >&2; exit 1; }

if ! mkdir "$LOCK_DIR" 2>/dev/null; then
  echo "another deployment is in progress: $LOCK_DIR" >&2
  exit 1
fi
acquired_lock=1

mkdir -p "$BACKUP_ROOT"
rm -rf "$NEW_DIST"

unzip -oq "$ZIP_PATH" -d "$NEW_DIST"
[ -f "$NEW_DIST/index.html" ] || { echo "missing index.html under $NEW_DIST" >&2; exit 1; }

if [ -e "$BASE_PATH/dist" ]; then
  mv "$BASE_PATH/dist" "$BACKUP_DIR"
fi

mv "$NEW_DIST" "$BASE_PATH/dist"
rm -f "$ZIP_PATH"

ls -1d "$BACKUP_ROOT"/dist_* 2>/dev/null | sort -r | tail -n +__PRUNE_START__ | while IFS= read -r old; do
  [ -n "$old" ] || continue
  echo "prune backup: $old"
  rm -rf "$old"
done
'@

  $remote = $remote.Replace("__BASE_B64__", $baseBase64)
  $remote = $remote.Replace("__VERSION_B64__", $versionBase64)
  $remote = $remote.Replace("__ZIP_B64__", $zipNameBase64)
  $remote = $remote.Replace("__KEEP_BACKUPS__", [string]$Config.KeepBackups)
  $remote = $remote.Replace("__PRUNE_START__", [string]$pruneStart)

  $remoteNormalized = $remote -replace "`r", ""
  $remoteBytes = $utf8.GetBytes($remoteNormalized)
  $remoteBase64 = [Convert]::ToBase64String($remoteBytes)

  $sshArgs = @(
    "-o", "BatchMode=yes",
    "-o", "ConnectTimeout=$($Config.ConnectTimeoutSec)",
    "-o", "ServerAliveInterval=15",
    "-o", "ServerAliveCountMax=2",
    $Config.Server,
    "printf '%s' '$remoteBase64' | base64 -d | bash"
  )

  Invoke-NativeCommand -FilePath $Config.SshExe -Arguments $sshArgs -Context "remote switch"

}


function Invoke-Deploy {

  $config = Get-Config
  $gitMeta = Get-GitMetadata
  $version = "{0}_{1}_{2}" -f (Get-Date -Format "yyyyMMdd_HHmmss_fff"), $gitMeta.BranchSafe, $gitMeta.Commit
  $timeText = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
  $zipName = "dist_$version.zip"
  $zipLocal = Join-Path -Path ([System.IO.Path]::GetTempPath()) -ChildPath $zipName
  $currentStep = "init"
  $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
  $deploySucceeded = $false

  try {
    $currentStep = "preflight"
    Invoke-Step "preflight" {
      Invoke-PreflightChecks -Config $config
    }

    $currentStep = "build"
    Invoke-Step "build" {
      Invoke-NativeCommand -FilePath "npm" -Arguments @("run", $config.BuildScript) -Context "npm run $($config.BuildScript)"
    }

    $currentStep = "zip"
    Invoke-Step "zip" {
      $distPath = Join-Path -Path $ScriptRoot -ChildPath "dist"
      if (-not (Test-Path -LiteralPath $distPath -PathType Container)) {
        throw "dist directory not found after build"
      }

      if (Test-Path -LiteralPath $zipLocal) {
        Remove-Item -LiteralPath $zipLocal -Force
      }

      $distAbs = (Resolve-Path -LiteralPath $distPath).Path
      New-DeployDistZip -DistPath $distAbs -ZipPath $zipLocal
    }

    $currentStep = "upload"
    Invoke-Step "upload" {
      $scpArgs = @(
        "-o", "BatchMode=yes",
        "-o", "ConnectTimeout=$($config.ConnectTimeoutSec)",
        $zipLocal,
        "$($config.Server):$($config.Base)/$zipName"
      )

      Invoke-NativeCommand -FilePath $config.ScpExe -Arguments $scpArgs -Context "scp upload"
    }

    $currentStep = "switch"
    Invoke-Step "switch" {
      Invoke-RemoteDeploy -Config $config -Version $version -ZipName $zipName
    }

    if (-not [string]::IsNullOrWhiteSpace($config.HealthcheckUrl)) {
      $currentStep = "healthcheck"
      Invoke-Step "healthcheck" {
        Test-Healthcheck -Url $config.HealthcheckUrl -TimeoutSec $config.HealthcheckTimeoutSec
      }
    }

    $deploySucceeded = $true
  }
  catch {
    $failTime = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $errText = $_.Exception.Message
    $packNote = if ($currentStep -in @("preflight", "build", "zip")) {
      "`n?说明：本地准备或打包阶段异常"
    }
    else {
      ""
    }

    try {
      Send-Ding -Config $config -Message @"
?【xx系统】更新失败
?环境：$($config.EnvName)
?失败时间：$failTime
??版本号：$version
?分支：$($gitMeta.Branch)
??服务器：$($config.Server)

?失败阶段：$currentStep
$packNote

?错误信息：
$errText
"@
    }
    catch {
      Write-Warning "钉钉失败通知发送失败：$($_.Exception.Message)"
    }

    throw
  }
  finally {
    $stopwatch.Stop()

    if (Test-Path -LiteralPath $zipLocal) {
      Remove-Item -LiteralPath $zipLocal -Force -ErrorAction SilentlyContinue
    }
  }

  if ($deploySucceeded) {
    try {
      Send-Ding -Config $config -Message @"
?【xx系统】更新成功
?环境：$($config.EnvName)
?发布时间：$timeText
??版本号：$version
?分支：$($gitMeta.Branch)
??服务器：$($config.Server)
?传输：zip 包
??耗时：$([Math]::Round($stopwatch.Elapsed.TotalSeconds, 2)) 秒
"@
    }
    catch {
      Write-Warning "部署已成功，但钉钉成功通知发送失败：$($_.Exception.Message)"
    }

    Write-Section -Name "done"
    Write-Host $version
  }

}


# =========================
# entry
# =========================

if ($PSBoundParameters.ContainsKey("Content")) {
  $config = Get-Config -ForDingOnly
  Send-Ding -Message $Content -Config $config
  exit 0
}

if (-not $Deploy) {
  $requireExplicitDeploy = Get-BoolEnvValue -Name "DEPLOY_REQUIRE_EXPLICIT" -Default $false
  if ($requireExplicitDeploy) {
    throw "Explicit deployment is required. Run: .\send_ding.ps1 -Deploy"
  }

  Write-Warning "未显式传入 -Deploy，当前按兼容模式继续部署。建议后续改为：.\send_ding.ps1 -Deploy"
}

Invoke-Deploy
