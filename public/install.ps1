# Installs Orson Code on Windows, and helps set up the coding agents it works with.
#
#   irm https://orson.aayanmishra.com/install.ps1 | iex
#   & ([scriptblock]::Create((irm https://orson.aayanmishra.com/install.ps1))) -Check
#
# The app comes with a command for the terminal, `orson`.
#
# It's for you only, so it never asks for an administrator. It only runs what you pick, and shows
# every command before it does. Agents are installed with their own maker's command. Running this
# again updates everything.
#
# This has to work with the PowerShell that comes with Windows, 5.1, and only has plain characters
# in it, because that one guesses wrong about any others.
param([switch]$Check, [Alias('y')][switch]$Yes, [string]$Dir = '', [string]$From = '', [switch]$Force, [Alias('h')][switch]$Help)

# Everything is in functions, and the last line starts them. So if the download breaks off halfway,
# nothing happens at all. `iex` runs it in your own window, so nothing here may end that or change
# how it behaves.
function Install-OrsonCode {
  param([bool]$Check, [bool]$Yes, [string]$Dir, [string]$From, [bool]$Force, [bool]$Help)
  $ErrorActionPreference = 'Stop'; $ProgressPreference = 'SilentlyContinue'
  $files = 'https://github.com/Aayan-Mishra/Orson-Code/releases/latest/download'
  $name = 'Orson Code'

  if ($Help) {
    @'
Installs Orson Code and helps set up the coding agents it works with.

  -Check        Look at this PC and its agents. Changes nothing.
  -Yes          Don't ask anything. Installs Orson and leaves the agents as they are.
  -Dir FOLDER   Where to put the app, instead of your own Programs folder.
  -From PLACE   Install from another address or folder, for testing.
  -Force        Install again, even if this version is already here.
  -Help         Show this.

  $env:NO_COLOR = 1 turns colors off.
'@ | Write-Host
    return 0
  }

  # ---- How it looks

  $esc = [char]27
  $fancy = -not [Console]::IsOutputRedirected -and $Host.UI.SupportsVirtualTerminal
  $ask = $fancy -and -not [Console]::IsInputRedirected -and -not $Yes -and -not $Check
  $page = [Console]::OutputEncoding
  try { [Console]::OutputEncoding = New-Object Text.UTF8Encoding $false } catch { }
  $wide = 80; $high = 24
  try { if ($fancy) { $wide = [Math]::Max(40, [Console]::WindowWidth - 1); $high = [Math]::Max(12, [Console]::WindowHeight) } } catch { }
  $wide = [Math]::Min(84, $wide)
  if ($fancy) {
    $ok = [string][char]0x2713; $new = [string][char]0x2191; $out = [string][char]0x25CB; $none = [string][char]0x2013; $bad = [string][char]0x00D7
    $on = [string][char]0x25CF; $off = [string][char]0x25CB; $at = [string][char]0x203A; $full = [string][char]0x2501; $rest = [string][char]0x2500; $to = [string][char]0x2192
    $spin = 0x280B, 0x2819, 0x2839, 0x2838, 0x283C, 0x2834, 0x2826, 0x2827, 0x2807, 0x280F | ForEach-Object { [string][char]$_ }
  } else { $ok = '+'; $new = '^'; $out = 'o'; $none = '-'; $bad = 'x'; $on = '[x]'; $off = '[ ]'; $at = '>'; $full = '='; $rest = '-'; $to = '->'; $spin = '|', '/', '-', '\' }
  $R = ''; $B = ''; $G = ''; $amber = ''; $green = ''; $red = ''
  # These grays and colors are readable on dark and on light backgrounds.
  if ($fancy -and -not $env:NO_COLOR) { $R = "$esc[0m"; $B = "$esc[1m"; $G = "$esc[38;5;243m"; $amber = "$esc[38;5;172m"; $green = "$esc[38;5;35m"; $red = "$esc[38;5;167m" }

  function Say([string]$s) { Write-Host "  $s" }
  function Gap { Write-Host '' }
  function Title([string]$s) { Gap; Say "$B$s$R" }
  function Raw([string]$s) { Write-Host -NoNewline $s }
  function Up([int]$n) { if ($n -gt 0) { Raw "$esc[$($n)A" } }
  function Cursor([bool]$show) { if ($fancy) { Raw $(if ($show) { "$esc[?25h" } else { "$esc[?25l" }) } }
  # Cut or fill a text to a width.
  function Fit([string]$s, [int]$n) { if ($n -le 0) { return '' }; if ($s.Length -gt $n) { $s = $s.Substring(0, [Math]::Max(0, $n - 3)) + '...' }; $s.PadRight($n) }
  # Gray, and over several lines if the window is narrow.
  function Quiet([string]$s) {
    $l = ''
    foreach ($w in $s -split ' ') { if ($l -and ($l.Length + $w.Length + 1) -gt ($wide - 4)) { Say "$G$l$R"; $l = $w } elseif ($l) { $l += " $w" } else { $l = $w } }
    if ($l) { Say "$G$l$R" }
  }
  # One line: a mark, a name, a version and a remark. Never wider than the window, so it can be redrawn.
  function Row([string]$mark, [string]$what, [string]$version, [string]$note) {
    $color = $G
    if ($mark -eq $ok) { $color = $green } elseif ($mark -eq $new -or $mark -eq $out) { $color = $amber } elseif ($mark -eq $bad) { $color = $red }
    $vw = 22
    if ($wide -lt 66) { $vw = 19; if (-not $version) { $version = $note; $note = ''; $vw = $wide - 27 }; if ($note.Length -gt ($wide - 27 - $vw)) { $note = '' } }
    $line = "  $color$mark$R  $(Fit $what 20)$G$(Fit $version $vw)$((Fit $note ($wide - 27 - $vw)).TrimEnd())$R"
    if ($fancy) { $line += "$esc[K" }
    Write-Host $line
  }
  # Stops all of it. The words are what went wrong, and what to do about it.
  function Fail([string]$what, [string[]]$next) { throw (New-Object InvalidOperationException ((@($what) + $next) -join "`n")) }
  function Tilde([string]$p) { if ($p.StartsWith($HOME, 'OrdinalIgnoreCase')) { '~' + $p.Substring($HOME.Length) } else { $p } }

  function Banner {
    Gap
    if (-not $fancy -or $wide -lt 50) { Say $name; Say 'Every coding agent in one place'; return }
    # The ring from Orson's icon, drawn on. Dots are made from numbers, one for each cell.
    $ring = @(
      @(0x2880, 0x28E4, 0x28F6, 0x28FF, 0x28F6, 0x28E4, 0x2840),
      @(0x28FE, 0x285F, 0x2801, 0x2800, 0x2808, 0x28BB, 0x28F7),
      @(0x28BF, 0x28E7, 0x2840, 0x2800, 0x2880, 0x28FC, 0x287F),
      @(0x2808, 0x281B, 0x283F, 0x28FF, 0x283F, 0x281B, 0x2801))
    $words = @('', "$B$name$R", "${G}Every coding agent in one place$R", '')
    $steps = if ($ask) { 1..7 } else { , 7 }
    foreach ($step in $steps) {
      if ($step -ne $steps[0]) { Up 4 }
      for ($r = 0; $r -lt 4; $r++) {
        $l = ''
        for ($c = 0; $c -lt 7; $c++) { $l += if ($c -lt $step) { [string][char]$ring[$r][$c] } else { ' ' } }
        Write-Host "  $amber$l$R   $($words[$r])$esc[K"
      }
      if ($ask) { Start-Sleep -Milliseconds 45 }
    }
  }

  # ---- Things that take a moment

  # A program away from this window, writing to a file.
  function Begin([string]$exe, [string]$arguments, [string]$file) {
    $i = @{ FilePath = $exe; RedirectStandardOutput = $file; RedirectStandardError = "$file.err"; PassThru = $true; WindowStyle = 'Hidden' }
    if ($arguments) { $i.ArgumentList = $arguments }
    $p = Start-Process @i
    # Without this Windows forgets how it ended.
    $null = $p.Handle
    $p
  }
  function Read-Lines([string]$file) {
    try {
      $s = New-Object IO.FileStream $file, 'Open', 'Read', 'ReadWrite'
      $t = (New-Object IO.StreamReader $s, ([Text.Encoding]::UTF8)).ReadToEnd(); $s.Dispose()
      # The last one may still be on its way.
      $l = $t -split "`r?`n"; if ($l.Count -gt 1) { $l[0..($l.Count - 2)] }
    } catch { }
  }
  # A single line that turns while something runs. Gives back how that ended.
  function Turn($p, [string]$words) {
    $i = 0
    Cursor $false
    while (-not $p.HasExited) { if ($fancy) { Raw "`r  $amber$($spin[$i++ % $spin.Count])$R  $((Fit $words ($wide - 6)).TrimEnd())$esc[K" }; Start-Sleep -Milliseconds 80 }
    if ($fancy) { Raw "`r$esc[K" }
    Cursor $true
    $p.WaitForExit(); $p.ExitCode
  }
  function Power([string]$command, [string]$how = '-NonInteractive') { $c = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes("`$ProgressPreference = 'SilentlyContinue'; [Net.ServicePointManager]::SecurityProtocol = 'Tls12'; $command")); "-NoProfile $how -ExecutionPolicy Bypass -EncodedCommand $c" }
  # In front of the user, so they can answer it.
  function Openly([string]$command) {
    $rule = $rest * ($wide - 4)
    Say "$G$rule$R"
    # Not through a pipe, or it couldn't ask anything.
    $p = Start-Process powershell.exe -ArgumentList (Power "$command; exit `$LASTEXITCODE" '') -NoNewWindow -Wait -PassThru
    Say "$G$rule$R"
    $p.ExitCode -eq 0
  }

  # ---- Asking

  function Yes-No([string]$question, [string]$a = 'Yes', [string]$b = 'No') {
    if (-not $ask) { return $false }
    $first = $true
    Cursor $false
    while ($true) {
      $x = if ($first) { "$amber$at$R $B$a$R" } else { "  $G$a$R" }; $y = if ($first) { "  $G$b$R" } else { "$amber$at$R $B$b$R" }
      Raw "`r  $question   $x   $y$esc[K"
      $k = [Console]::ReadKey($true)
      if ($k.Key -in 'LeftArrow', 'RightArrow', 'UpArrow', 'DownArrow', 'Tab') { $first = -not $first }
      elseif ($k.Key -eq 'Y') { $first = $true; break } elseif ($k.Key -in 'N', 'Q', 'Escape') { $first = $false; break } elseif ($k.Key -eq 'Enter') { break }
    }
    Raw "`r$esc[K"; Cursor $true
    $first
  }
  function Choose($items) {
    $i = 0; $top = 0; $drawn = 0
    $room = [Math]::Min($items.Count, [Math]::Max(3, $high - 9))
    Cursor $false
    while ($true) {
      if ($i -lt $top) { $top = $i } elseif ($i -ge $top + $room) { $top = $i - $room + 1 }
      Up $drawn
      for ($n = $top; $n -lt $top + $room; $n++) {
        $it = $items[$n]
        $box = if ($it.On) { "$amber$on$R" } else { "$G$off$R" }
        $note = (Fit $it.Note ($wide - 40)).TrimEnd()
        if ($n -eq $i) { Write-Host "  $amber$at$R $box $B$(Fit $it.Name 32)$R$G$note$R$esc[K" } else { Write-Host "    $box $(Fit $it.Name 32)$G$note$R$esc[K" }
      }
      # What it would run, so nothing is a surprise.
      Write-Host "$esc[K"; Write-Host "  $G$((Fit "Runs: $($items[$i].Command)" ($wide - 4)).TrimEnd())$R$esc[K"
      Write-Host "  ${G}up/down move   space choose   a all   enter continue$R$esc[K"
      $drawn = $room + 3
      $k = [Console]::ReadKey($true)
      if ($k.Key -in 'UpArrow', 'K') { $i = ($i + $items.Count - 1) % $items.Count }
      elseif ($k.Key -in 'DownArrow', 'J') { $i = ($i + 1) % $items.Count }
      elseif ($k.Key -eq 'Spacebar') { $items[$i].On = -not $items[$i].On }
      elseif ($k.Key -eq 'A') { $all = @($items | Where-Object { -not $_.On }).Count -gt 0; foreach ($it in $items) { $it.On = $all } }
      elseif ($k.Key -eq 'Enter') { break }
      elseif ($k.Key -in 'Q', 'Escape') { Cursor $true; throw (New-Object OperationCanceledException) }
    }
    # Leave only what was chosen on the screen.
    Up $drawn; Raw "$esc[J"; Cursor $true
    $some = @($items | Where-Object { $_.On })
    foreach ($it in $some) { Say "$amber$on$R  $($it.Name)" }
    if (-not $some) { Quiet "Nothing for now. Agents can be set up later, from Agents in $name." }
  }

  # ---- This PC

  # For programs that were installed after this window was opened.
  function Fresh-Path {
    $parts = @($env:Path -split ';') + @([Environment]::GetEnvironmentVariable('Path', 'User') -split ';') + @([Environment]::GetEnvironmentVariable('Path', 'Machine') -split ';') + @("$HOME\.local\bin", "$HOME\.opencode\bin", "$HOME\.grok\bin", "$env:APPDATA\npm")
    $env:Path = ($parts | Where-Object { $_ } | Select-Object -Unique) -join ';'
  }
  function Ask-Version([string]$program, [string[]]$arguments) {
    # Programs that write to the wrong place shouldn't stop this.
    $ErrorActionPreference = 'Continue'
    if (-not (Get-Command $program -CommandType Application -ErrorAction SilentlyContinue)) { return $null }
    $t = (& $program @arguments 2>$null | Out-String)
    if ($t -match '\d+(\.\d+)+') { $Matches[0] } else { '' }
  }
  function WebView {
    $id = '{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
    foreach ($k in "HKLM:\SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\$id", "HKLM:\SOFTWARE\Microsoft\EdgeUpdate\Clients\$id", "HKCU:\Software\Microsoft\EdgeUpdate\Clients\$id") {
      $v = (Get-ItemProperty -Path $k -Name pv -ErrorAction SilentlyContinue).pv
      if ($v -and $v -ne '0.0.0.0') { return $v }
    }
  }

  $temp = $null; $code = 0
  try {
    if ($env:OS -ne 'Windows_NT') { Fail 'This is the installer for Windows.' @('On a Mac or Linux: curl -fsSL https://orson.aayanmishra.com/install.sh | bash') }
    if (-not $From) { $From = if ($env:ORSON_FROM) { $env:ORSON_FROM } else { $files } }
    $From = $From.TrimEnd('/', '\')
    # Encrypted, or from this computer. Nothing else.
    $web = $From -match '^https://' -or $From -match '^http://(127\.0\.0\.1|localhost):'
    if (-not $web -and -not (Test-Path -LiteralPath $From -PathType Container)) { Fail '-From has to be an https address or a folder.' }
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $temp = Join-Path ([IO.Path]::GetTempPath()) ('orson-install.' + [Guid]::NewGuid().ToString('N').Substring(0, 8))
    $null = New-Item -ItemType Directory -Path $temp
    $log = if ($Check) { "$temp\log" } else { "$env:LOCALAPPDATA\Orson Code\install.log" }
    $null = New-Item -ItemType Directory -Force -Path (Split-Path $log)
    Set-Content -Path $log -Value "$name, $(Get-Date -Format s)"
    if (-not $Dir) { $Dir = "$env:LOCALAPPDATA\Programs" }
    $app = Join-Path ($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($Dir)) $name
    $window = "$app\orson-code.exe"; $orson = "$app\orson.exe"

    Banner
    Title 'This PC'
    $os = Get-CimInstance Win32_OperatingSystem
    $build = [int]$os.BuildNumber
    # Older ones have no sockets of the kind Orson uses, and no way to run a terminal in a window.
    if ($build -lt 17763) { Fail "$name needs Windows 10 version 1809 or newer." @("This is build $build.") }
    $chip = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
    if ($chip -eq 'ARM64' -and $build -lt 22000) { Fail "$name needs Windows 11 on a PC with an ARM chip." }
    if ($chip -notin 'AMD64', 'ARM64') { Fail "$name needs 64-bit Windows." }
    Row $ok (($os.Caption -replace '^Microsoft ', '') -replace ' (Home|Pro|Enterprise|Education|Datacenter|Standard).*', '') "build $build" $(if ($chip -eq 'ARM64') { 'ARM, runs the Intel version' } else { '64-bit' })
    $memory = [Math]::Round($os.TotalVisibleMemorySize / 1MB)
    Row $ok 'Memory' "$memory GB" $(if ($memory -lt 16) { 'small local models only' })
    $free = [Math]::Floor((New-Object IO.DriveInfo ([IO.Path]::GetPathRoot($app))).AvailableFreeSpace / 1e9)
    if ($free -lt 1) { Row $bad 'Disk' 'less than 1 GB free' ''; Fail "There isn't enough room on the disk." @("$name needs about 100 MB, and agents need some for copies of your projects.") }
    Row $ok 'Disk' "$free GB free" ''

    Title 'Tools and packages'
    Fresh-Path
    $winget = [bool](Get-Command winget -ErrorAction SilentlyContinue)
    $git = Ask-Version 'git' @('--version')
    if ($null -eq $git) { Row $bad 'Git' '' 'Orson needs it' } elseif ([version]($git -replace '^(\d+\.\d+).*', '$1') -lt [version]'2.40') { Row $new 'Git' $git 'teams of agents need 2.40' } else { Row $ok 'Git' $git '' }
    $view = WebView
    if ($view) { Row $ok 'WebView2' $view '' } else { Row $bad 'WebView2' '' 'the window needs it' }
    $gh = Ask-Version 'gh' @('--version'); $signed = $false
    if ($null -eq $gh) { Row $none 'GitHub CLI' '' 'for opening pull requests' }
    else { $ErrorActionPreference = 'Continue'; $null = & gh auth token 2>$null; $signed = $LASTEXITCODE -eq 0; $ErrorActionPreference = 'Stop'; if ($signed) { Row $ok 'GitHub CLI' $gh '' } else { Row $out 'GitHub CLI' $gh 'not signed in' } }
    $node = Ask-Version 'node' @('--version')
    if ($null -eq $node) { Row $none 'Node' '' 'only if your projects use it' } else { Row $ok 'Node' $node '' }

    # ---- Getting Orson

    Title 'Download'
    if ((Test-Path $app) -and -not (Test-Path $window) -and @(Get-ChildItem -Force $app).Count) { Fail "There's something else at $app." @('Move it away, or choose another folder with -Dir.') }
    $here = if (Test-Path "$app\VERSION") { (Get-Content "$app\VERSION" -TotalCount 1).Trim() } else { '' }
    $list = @{}
    try {
      $text = if ($web) { $r = Invoke-WebRequest -UseBasicParsing "$From/latest.txt"; if ($r.Content -is [byte[]]) { [Text.Encoding]::UTF8.GetString($r.Content) } else { $r.Content } } else { Get-Content -Raw -LiteralPath "$From\latest.txt" }
    } catch { Add-Content $log $_; Fail "Couldn't reach $($From -replace '^https://')." @('Check your connection, then run this again.') }
    foreach ($l in $text -split "`r?`n") { if ($l -match '^([a-z0-9-]+)=(.*)$') { $list[$Matches[1]] = $Matches[2] } }
    $version = $list['version']
    # Only these are read, and only in the shape they should have.
    if ($version -notmatch '^[0-9A-Za-z.-]+$') { Fail "The list of versions at $($From -replace '^https://') doesn't make sense." @("That's our mistake, not yours. Please try again later.") }
    if (-not $list['windows-x64']) { Fail "$name $version isn't there for Windows yet." @('Please try again later.') }
    if ($list['windows-x64'] -notmatch '^([0-9A-Za-z][0-9A-Za-z._-]*\.zip) ([1-9][0-9]*) ([0-9a-f]{64})$') { Fail "The list of versions at $($From -replace '^https://') doesn't make sense." @("That's our mistake, not yours. Please try again later.") }
    $file = $Matches[1]; $size = [long]$Matches[2]; $sum = $Matches[3]
    $older = { param($a, $b) try { [version](($a -replace '-.*') + '.0') -lt [version](($b -replace '-.*') + '.0') } catch { $true } }
    $fresh = -not $here -or $Force -or (& $older $here $version)
    if (-not $fresh) { Row $ok $name $here 'already the newest'; $source = $app }
    else {
      $zip = "$temp\app.zip"
      try {
        $request = if ($web) { $q = [Net.WebRequest]::Create("$From/$file"); $q.UserAgent = 'orson-install'; $a = $q.GetResponse(); $a.GetResponseStream() } else { [IO.File]::OpenRead("$From\$file") }
        $save = [IO.File]::Create($zip); $buffer = New-Object byte[] 131072; $have = 0L; $shown = [Diagnostics.Stopwatch]::StartNew()
        Cursor $false
        while (($n = $request.Read($buffer, 0, $buffer.Length)) -gt 0) {
          $save.Write($buffer, 0, $n); $have += $n
          if ($have -gt $size) { break }
          if ($fancy -and $shown.ElapsedMilliseconds -gt 60) {
            $w = [Math]::Max(8, [Math]::Min(40, $wide - 36)); $done = [int][Math]::Floor($have * $w / $size)
            Raw ("`r  $amber$($full * $done)$G$($rest * ($w - $done))$R  $G{0:N1} of {1:N1} MB$R$esc[K" -f ($have / 1e6), ($size / 1e6)); $shown.Restart()
          }
        }
      } catch { Add-Content $log $_; Fail "The download didn't finish." @('Run this again to start over.') }
      finally { if ($save) { $save.Dispose() }; if ($request) { $request.Dispose() }; if ($fancy) { Raw "`r$esc[K" }; Cursor $true }
      if ((Get-FileHash -Algorithm SHA256 -LiteralPath $zip).Hash -ne $sum) { Fail "The download isn't what it should be, so nothing was installed." @('Please try again. If it keeps happening, something is changing it on the way.') }
      Add-Type -AssemblyName System.IO.Compression.FileSystem
      [IO.Compression.ZipFile]::ExtractToDirectory($zip, "$temp\new")
      $source = "$temp\new\$name"
      if (-not (Test-Path "$source\orson-code.exe") -or -not (Test-Path "$source\orson.exe")) { Fail 'The app in the download is damaged, so nothing was installed.' }
      if ($here -and $here -ne $version) { Row $new $name "$here $to $version" 'downloaded and checked' } else { Row $ok $name $version 'downloaded and checked' }
    }

    # ---- Agents

    Title 'Agents'
    $names = [ordered]@{ claude = 'Claude Code'; codex = 'Codex'; antigravity = 'Antigravity'; grok = 'Grok Build'; muse = 'Muse Code'; devin = 'Devin'; opencode = 'OpenCode'; local = 'Local models'; vm = 'Throwaway VMs' }
    function Parse([string[]]$lines) {
      $found = @{}
      foreach ($l in $lines) { $f = $l -split [char]31; if ($f.Count -ge 9 -and $names.Contains($f[0])) { $found[$f[0]] = [pscustomobject]@{ Id = $f[0]; Name = $f[1]; State = $f[2]; Version = $f[3]; Newer = $f[4]; Note = $f[5]; Command = $f[6]; Update = $f[8] } } }
      $found
    }
    function Paint($found, [int]$tick, [bool]$over) {
      foreach ($id in $names.Keys) {
        $a = $found[$id]
        if (-not $a) { if ($over) { Row $bad $names[$id] '' "couldn't be checked" } else { Row $spin[$tick % $spin.Count] $names[$id] '' '' }; continue }
        $show = if ($a.Newer) { "$($a.Version) $to $($a.Newer)" } else { $a.Version }
        switch ($a.State) {
          'ready' { Row $ok $a.Name $show $(if ($id -in 'vm', 'local') { $a.Note } elseif ($id -eq 'muse') { "sign-in can't be checked" }) }
          'old' { Row $new $a.Name $show $(if ($a.Note) { 'has to be updated' }) }
          'out' { Row $out $a.Name $show 'not signed in' }
          'missing' { Row $none $a.Name $show 'not installed' }
          'off' { Row $out $a.Name $show 'not running' }
          default { Row $bad $a.Name $show $a.Note }
        }
      }
    }
    # Orson looks for them itself, so this list is what the app will see.
    function Look([string]$program, [string]$which, [string]$words) {
      $p = Begin $program "check $which".Trim() "$temp\again"
      $null = Turn $p $words
      (Parse (Read-Lines "$temp\again"))[$which]
    }
    $p = Begin "$source\orson.exe" 'check' "$temp\agents"
    $tick = 0; $limit = [Diagnostics.Stopwatch]::StartNew()
    if ($fancy) { Cursor $false; Paint @{} 0 $false }
    while (-not $p.HasExited -and $limit.Elapsed.TotalSeconds -lt 60) { Start-Sleep -Milliseconds 80; if ($fancy) { $tick++; $f = Parse (Read-Lines "$temp\agents"); Up $names.Count; Paint $f $tick $false } }
    if (-not $p.HasExited) { try { $p.Kill() } catch { } }
    $agents = Parse (Read-Lines "$temp\agents")
    if ($fancy) { Up $names.Count }
    Paint $agents 0 $true; Cursor $true
    Add-Content $log (Get-Content "$temp\agents.err" -ErrorAction SilentlyContinue)
    if ($Check) { Gap; Say "${G}This was only a look. Nothing was changed.$R"; Gap; return 0 }

    $items = New-Object Collections.ArrayList
    function Offer($id, $name, $note, $command, [bool]$shown, [bool]$on) { if ($command) { $null = $items.Add([pscustomobject]@{ Id = $id; Name = $name; Note = $note; Command = $command; Shown = $shown; On = $on }) } }
    $get = 'winget install --exact --accept-source-agreements --accept-package-agreements --source winget --id'
    if ($ask) {
      if ($null -eq $git -and $winget) { Offer 'git' 'Install Git' 'Orson needs it' "$get Git.Git" $true $true }
      if (-not $view) { if ($winget) { Offer 'view' 'Install WebView2' 'from Microsoft, the window needs it' "$get Microsoft.EdgeWebView2Runtime" $true $true } }
      foreach ($a in $names.Keys | ForEach-Object { $agents[$_] } | Where-Object { $_ }) { if ($a.Update -and $a.Newer) { Offer $a.Id "Update $($a.Name)" "$($a.Version) $to $($a.Newer)" $a.Update $false $true } elseif ($a.State -eq 'old') { Offer $a.Id "Update $($a.Name)" $a.Version $a.Command $false $true } }
      foreach ($a in $names.Keys | ForEach-Object { $agents[$_] } | Where-Object { $_ -and $_.State -eq 'out' }) { Offer $a.Id "Sign in to $($a.Name)" 'with your own account' $a.Command $true $false }
      if ($null -ne $gh -and -not $signed) { Offer 'gh' 'Sign in to GitHub' 'for opening pull requests' 'gh auth login' $true $false }
      foreach ($a in $names.Keys | ForEach-Object { $agents[$_] } | Where-Object { $_ -and $_.State -eq 'missing' }) {
        $n = switch ($a.Id) { 'local' { 'free models that stay on this PC' } 'opencode' { 'has free models' } default { 'needs an account' } }
        # Some come from npm, which is a part of Node.
        if ($a.Command -notmatch '^npm ' -or $null -ne $node) { Offer $a.Id $(if ($a.Id -eq 'local') { 'Install Ollama' } else { "Install $($a.Name)" }) $n $a.Command $false $false }
      }
      if ($null -eq $gh -and $winget) { Offer 'gh-new' 'Install GitHub CLI' 'for opening pull requests' "$get GitHub.cli" $true $false }
      if ($items.Count) {
        Title 'What should be set up?'
        if (@($agents.Values | Where-Object { $_.State -eq 'ready' -and $_.Id -notin 'vm', 'local' }).Count) { Quiet "All of this is optional. Agents can be set up from inside $name as well." } else { Quiet 'Orson needs at least one agent. Local models count too.' }
        Gap; Choose $items
      }
    }

    # ---- Setting up

    $failed = $false; $command = ''
    if ($fresh -or $items.Count) { Title 'Setting up' }
    if ($fresh) {
      $open = { @(Get-Process -Name 'orson-code' -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $window }).Count -gt 0 }
      $restart = $false
      if (& $open) {
        if ($ask) {
          Say "$name is open. ${G}Quit it, and this goes on by itself.$R"
          $i = 0; Cursor $false
          while (& $open) { Raw "`r  $amber$($spin[$i++ % $spin.Count])$R  Waiting for $name to quit$esc[K"; Start-Sleep -Milliseconds 120 }
          Raw "`r$esc[K"; Up 1; Raw "$esc[J"; Cursor $true
        } else { $restart = $true }
      }
      try {
        $null = New-Item -ItemType Directory -Force -Path $app
        # What an earlier update couldn't take away because it was in use.
        Get-ChildItem -LiteralPath $app -Filter '*.old-*' | Remove-Item -Force -ErrorAction SilentlyContinue
        foreach ($f in Get-ChildItem -LiteralPath $source -File) {
          $place = Join-Path $app $f.Name
          # A program that's running can't be replaced, but it can be renamed.
          if (Test-Path -LiteralPath $place) { $was = "$place.old-$PID"; Move-Item -Force -LiteralPath $place $was; try { Copy-Item -LiteralPath $f.FullName $place } catch { Move-Item -Force -LiteralPath $was $place; throw }; Remove-Item -Force -LiteralPath $was -ErrorAction SilentlyContinue }
          else { Copy-Item -LiteralPath $f.FullName $place }
        }
      } catch { Add-Content $log $_; Fail "The app couldn't be put in $app." @("See $log", 'Or choose another folder with -Dir.') }
      try {
        $link = (New-Object -ComObject WScript.Shell).CreateShortcut("$([Environment]::GetFolderPath('Programs'))\$name.lnk")
        $link.TargetPath = $window; $link.WorkingDirectory = $HOME; $link.Description = 'Every coding agent in one place'; $link.Save()
      } catch { Add-Content $log $_; $failed = $true; Row $bad 'Start menu' '' "couldn't be changed" }
      Row $ok $name $version "in $(Tilde (Split-Path $app))"
    }
    # So a terminal finds it. That changes how all your terminals start, so it's for you to decide.
    $key = 'HKCU:\Environment'
    # Read as it's written, or names like %USERPROFILE% in it would be lost.
    $path = [string](Get-Item $key).GetValue('Path', '', 'DoNotExpandEnvironmentNames')
    $inPath = @(([Environment]::ExpandEnvironmentVariables($path) + ';' + [Environment]::GetEnvironmentVariable('Path', 'Machine')) -split ';' | ForEach-Object { $_.TrimEnd('\') }) -contains $app
    if ($inPath) { Row $ok 'orson' 'for the terminal' ''; $command = 'now' }
    elseif (Yes-No 'Add Orson to your PATH, so typing orson works?') {
      try {
        Set-ItemProperty -Path $key -Name Path -Type ExpandString -Value ((@($path.TrimEnd(';')) + $app | Where-Object { $_ }) -join ';')
        # Setting anything this way tells open programs to look again.
        [Environment]::SetEnvironmentVariable('ORSON_INSTALL', $null, 'User')
        Row $ok 'orson' 'for the terminal' 'added to your PATH'; $command = 'later'
      } catch { Add-Content $log $_; $failed = $true; Row $bad 'orson' 'for the terminal' "your PATH can't be changed" }
    } else { Quiet "To use orson in your terminal, add this folder to your PATH: $app" }

    foreach ($it in $items | Where-Object { $_.On }) {
      $who = $it.Name -replace '^(Update|Install|Sign in to) '
      if ($it.Shown) {
        Say "$B$($it.Name)$R"; if ($it.Name -like 'Sign in*') { Quiet 'This part is between you and them. Orson never sees it.' }
        $null = Openly $it.Command
      } else {
        $p = Begin 'powershell.exe' (Power "$($it.Command); exit `$LASTEXITCODE") "$temp\out"
        $r = Turn $p $(if ($it.Name -like 'Update*') { "Updating $who" } else { "Installing $who" })
        Add-Content $log @("`n> $($it.Command)", (Get-Content -Raw "$temp\out" -ErrorAction SilentlyContinue), (Get-Content -Raw "$temp\out.err" -ErrorAction SilentlyContinue))
        if ($r -ne 0) {
          Row $bad $who '' "didn't work"
          foreach ($l in @(Get-Content "$temp\out" -ErrorAction SilentlyContinue | Where-Object { $_.Trim() } | Select-Object -Last 3)) { Say "   $G$((Fit ($l -replace "$esc\[[0-9;?]*[A-Za-z]") ($wide - 7)).TrimEnd())$R" }
          if (-not (Yes-No 'Try again where you can see it?')) { $failed = $true; continue }
          if (-not (Openly $it.Command)) { Row $bad $who '' "still didn't work"; $failed = $true; continue }
        }
      }
      Fresh-Path
      if ($it.Id -eq 'git') { if ($null -ne (Ask-Version 'git' @('--version'))) { Row $ok 'Git' '' 'installed'; $git = 'yes' } else { Row $bad 'Git' '' "still isn't there"; $failed = $true }; continue }
      if ($it.Id -eq 'view') { $view = WebView; if ($view) { Row $ok 'WebView2' $view 'installed' } else { Row $bad 'WebView2' '' "still isn't there"; $failed = $true }; continue }
      if ($it.Id -eq 'gh-new') { if ($null -ne (Ask-Version 'gh' @('--version'))) { Row $ok 'GitHub CLI' '' 'installed' } else { Row $bad 'GitHub CLI' '' "still isn't there"; $failed = $true }; continue }
      if ($it.Id -eq 'gh') { $ErrorActionPreference = 'Continue'; $null = & gh auth token 2>$null; $good = $LASTEXITCODE -eq 0; $ErrorActionPreference = 'Stop'; if ($good) { Row $ok 'GitHub' '' 'signed in' } else { Row $out 'GitHub' '' 'not signed in' }; continue }
      $a = Look $orson $it.Id "Checking $who"
      switch ($(if ($a) { $a.State } else { '' })) {
        { $_ -in 'ready', 'old' } { Row $ok $who $a.Version $(if ($it.Name -like 'Update*') { 'updated' } else { 'ready' }) }
        'out' {
          Row $out $who $a.Version 'not signed in'
          if (-not $it.Shown -and $a.Command -and (Yes-No "Sign in to $who now?" 'Yes' 'Later')) {
            Quiet 'This part is between you and them. Orson never sees it.'
            $null = Openly $a.Command; $a = Look $orson $it.Id "Checking $who"
            if ($a -and $a.State -in 'ready', 'old') { Row $ok $who $a.Version 'signed in' } else { Row $out $who '' 'not signed in' }
          }
        }
        default { Row $bad $who '' $(if ($a -and $a.Note) { $a.Note } else { "still isn't there" }); $failed = $true }
      }
    }

    Gap
    if ($null -eq $git) { Quiet "Orson needs Git. To install it: $(if ($winget) { 'winget install Git.Git' } else { 'https://git-scm.com/downloads/win' })" }
    if (-not $view) { Quiet "The window needs Microsoft's WebView2: https://developer.microsoft.com/microsoft-edge/webview2" }
    if ($failed) { Say "$name is installed."; Quiet "What went wrong with the rest is in $(Tilde $log)" }
    elseif ($fresh -or @($items | Where-Object { $_.On }).Count) { Say "$green$ok$R  ${B}All set.$R" } else { Say "$green$ok$R  ${B}Everything is up to date.$R" }
    if ($restart) { Quiet "$name was open. Quit and reopen it to get the new version." }
    if ($command) { Say "${G}In a $(if ($command -eq 'later') { 'new ' })terminal, type$R orson ${G}in any project.$R" }
    Say "${G}Run this again any time to update.$R"
    Gap
    if ($view -and (Yes-No "Open $name now?" 'Yes' 'Later')) { Start-Process $window; Say "${G}Opening $name...$R"; Gap }
  } catch [OperationCanceledException] {
    Gap; Say "Stopped. ${G}Run it again whenever you like.$R"; $code = 130
  } catch [InvalidOperationException] {
    $l = $_.Exception.Message -split "`n"
    Gap; Say "$red$bad$R  $($l[0])"; foreach ($x in $l | Select-Object -Skip 1) { if ($x) { Say "   $G$x$R" } }
    Gap; $code = 1
  } finally {
    Cursor $true
    if ($temp) { Remove-Item -Recurse -Force -LiteralPath $temp -ErrorAction SilentlyContinue }
    try { [Console]::OutputEncoding = $page } catch { }
  }
  $code
}

$orsonCode = Install-OrsonCode -Check $Check -Yes $Yes -Dir $Dir -From $From -Force $Force -Help $Help | Select-Object -Last 1
# As a file it can say how it went. In your own window that would close it, so it tidies up instead.
if ($PSCommandPath) { exit $orsonCode }
Remove-Item -LiteralPath Function:\Install-OrsonCode -ErrorAction SilentlyContinue
Remove-Variable Check, Yes, Dir, From, Force, Help, orsonCode -ErrorAction SilentlyContinue
