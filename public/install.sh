#!/bin/bash
# Installs Orson Code on macOS and Linux, and helps set up the coding agents it works with.
# On Windows there's install.ps1 for that. This starts it, if it's run in Git Bash.
#
#   curl -fsSL https://orson.aayanmishra.com/install.sh | bash
#   curl -fsSL https://orson.aayanmishra.com/install.sh | bash -s -- --check
#
# The app comes with a command for the terminal, `orson`, which is linked from ~/.local/bin.
#
# It only runs what you pick, and shows every command before it does. Agents are installed with
# their own maker's command. The only ones that use sudo are for your Linux's own packages.
# Running this again updates everything.

if [ -z "${BASH_VERSION:-}" ]; then echo "Please run this with bash:  curl -fsSL https://orson.aayanmishra.com/install.sh | bash"; exit 1; fi

# Everything is in functions, and the last line starts them. So if the download breaks off
# halfway, nothing happens at all. It has to work with the bash that comes with macOS, 3.2.

SITE="https://orson.aayanmishra.com"
FILES="https://github.com/Aayan-Mishra/Orson-Code/releases/latest/download"
ID="code.orson.desktop"
NAME="Orson Code"
MIN_MACOS=12
MIN_GLIBC=35
US=$'\037'

usage() {
  cat <<EOF
Installs Orson Code and helps set up the coding agents it works with.

  --check        Look at this computer and its agents. Changes nothing.
  --yes, -y      Don't ask anything. Installs Orson and leaves the agents as they are.
  --dir FOLDER   Where to put the app, instead of Applications or ~/.local/share.
  --from PLACE   Install from another address or folder, for testing.
  --force        Install again, even if this version is already here.
  --help, -h     Show this.

  NO_COLOR=1 turns colors off.
EOF
}

# ---- How it looks

set_up_terminal() {
  TTY=""; COLS=80; LINES_=24; FANCY=""; ASK=""
  if [ -t 1 ] && [ "${TERM:-dumb}" != dumb ]; then FANCY=1; fi
  # The script itself comes in through stdin, so keys have to be read from the terminal.
  if [ -n "$FANCY" ] && { exec 3</dev/tty; } 2>/dev/null; then TTY=1; [ -n "$YES$CHECK" ] || ASK=1; fi
  measure

  UTF=""
  case "${LC_ALL:-${LC_CTYPE:-${LANG:-}}}" in *[Uu][Tt][Ff]-8*|*[Uu][Tt][Ff]8*) UTF=1 ;; esac
  if [ -n "$UTF" ]; then
    OK="✓"; NEW="↑"; OUT="○"; NONE="–"; BAD="✕"; ON="◉"; OFF="○"; AT="❯"; FULL="━"; REST="─"; TO="→"; DOTS="…"; BAR="│"; APOS="’"
    SPIN=(⠋ ⠙ ⠹ ⠸ ⠼ ⠴ ⠦ ⠧ ⠇ ⠏)
  else
    OK="+"; NEW="^"; OUT="o"; NONE="-"; BAD="x"; ON="[x]"; OFF="[ ]"; AT=">"; FULL="="; REST="-"; TO="->"; DOTS="..."; BAR="|"; APOS="'"
    SPIN=('|' / - '\')
  fi

  R=""; B=""; G=""; AMBER=""; GREEN=""; RED=""
  if [ -n "$FANCY" ] && [ -z "${NO_COLOR:-}" ]; then
    # These grays and colors are readable on dark and on light backgrounds.
    R=$'\033[0m'; B=$'\033[1m'; G=$'\033[38;5;243m'; AMBER=$'\033[38;5;172m'; GREEN=$'\033[38;5;35m'; RED=$'\033[38;5;167m'
  fi
}
measure() {
  local size
  if [ -n "$TTY" ] && size=$(stty size <&3 2>/dev/null) && [ -n "$size" ]; then LINES_=${size% *}; COLS=${size#* }; fi
  [ "${COLS:-0}" -ge 30 ] 2>/dev/null || COLS=80
  [ "${LINES_:-0}" -ge 10 ] 2>/dev/null || LINES_=24
  WIDE=$((COLS > 84 ? 84 : COLS))
}
hide_cursor() { [ -z "$FANCY" ] || printf '\033[?25l'; }
show_cursor() { [ -z "$FANCY" ] || printf '\033[?25h'; }
up() { [ "$1" -le 0 ] || printf '\033[%dA' "$1"; }
say() { printf '  %s\n' "$*"; }
gap() { printf '\n'; }
# Gray, and over several lines if the window is narrow.
quiet() { local l; printf '%s\n' "$1" | fold -s -w $((WIDE - 4)) | while IFS= read -r l; do printf '  %s%s%s\n' "$G" "$l" "$R"; done; }
title() { gap; printf '  %s%s%s\n' "$B" "$1" "$R"; }

# Cut or fill a text to a width. printf counts bytes, so it can't do this.
CUT=""
fit() {
  local s=$1 n=$2
  [ "$n" -gt 0 ] || { CUT=""; return; }
  if [ ${#s} -gt "$n" ]; then
    if [ "$n" -gt ${#DOTS} ]; then s="${s:0:$((n - ${#DOTS}))}$DOTS"; else s="${s:0:$n}"; fi
  fi
  while [ ${#s} -lt "$n" ]; do s="$s "; done
  CUT=$s
}
trim() { local s=$1; while [ "${s% }" != "$s" ]; do s=${s% }; done; CUT=$s; }

# One line: a mark, a name, a version and a remark. Never wider than the window, so it can be redrawn.
line() {
  local mark=$1 name=$2 version=$3 note=$4 color=$G vw=22 left
  case "$mark" in "$OK") color=$GREEN ;; "$NEW") color=$AMBER ;; "$OUT") color=$AMBER ;; "$BAD") color=$RED ;; esac
  case "$mark" in "$NONE") ;; *) [ -z "$5" ] || color=$AMBER ;; esac
  if [ "$WIDE" -lt 66 ]; then
    # Not enough room for everything. What doesn't fit whole isn't worth half.
    vw=19; [ -n "$version" ] || { version=$note; note=""; vw=$((WIDE - 27)); }
    [ ${#note} -le $((WIDE - 27 - vw)) ] || note=""
  fi
  fit "$name" 20; name=$CUT
  fit "$version" $vw; [ -n "$note" ] || trim "$CUT"; version=$CUT
  left=$((WIDE - 27 - vw)); fit "$note" $left; trim "$CUT"; note=$CUT
  printf '  %s%s%s  %s%s%s%s%s' "$color" "$mark" "$R" "$name" "$G" "$version" "$note" "$R"
  [ -z "$FANCY" ] || printf '\033[K'
  printf '\n'
}

# The ring from Orson's icon, drawn on. Every frame is four lines.
RING=(
  "        |        |      ⠈⠉|        "
  "        |        |     ⢀⣼⡟|      ⠙ "
  "        |        |     ⢀⣼⡟|    ⣶⠿⠛ "
  "        |        |  ⡀  ⢀⣼⡟| ⠚⠿⣶⣶⠿⠛ "
  "        |        |⢻⣧⡀  ⢀⣼⡟| ⠛⠿⣶⣶⠿⠛ "
  " ⣄      |⣼⡟⠁     |⢻⣧⡀  ⢀⣼⡟| ⠛⠿⣶⣶⠿⠛ "
  " ⣤⣶⠿    |⣼⡟⠁     |⢻⣧⡀  ⢀⣼⡟| ⠛⠿⣶⣶⠿⠛ "
  " ⣤⣶⠿⠿⣶⠄ |⣼⡟⠁     |⢻⣧⡀  ⢀⣼⡟| ⠛⠿⣶⣶⠿⠛ "
)
ring_frame() {
  local rest="$1|" row n=0 words=("$B$NAME$R" "${G}Every coding agent in one place$R" "" "")
  while [ $n -lt 4 ]; do
    row=${rest%%|*}; rest=${rest#*|}
    case $n in 1) row="${row:0:6}${AMBER}⣠⡄${R}" ;; 2) row="${row:0:6}$AMBER${row:6:2}$R" ;; esac
    printf '  %s   %s\033[K\n' "$row" "${words[$n]}"
    n=$((n + 1))
  done
}
banner() {
  gap
  if [ -z "$FANCY" ] || [ -z "$UTF" ] || [ "$COLS" -lt 50 ]; then say "$B$NAME$R"; say "${G}Every coding agent in one place$R"; return; fi
  local i=0
  while [ $i -lt ${#RING[@]} ]; do
    [ $i -eq 0 ] || up 4
    ring_frame "${RING[$i]}"
    [ -z "$ASK" ] || sleep 0.05
    i=$((i + 1))
  done
}

# ---- Things that take a moment

# Rows that are looked up side by side, and filled in as the answers come.
row_start() { N=0; ROW_KEY=(); ROW_NAME=(); ROW_MARK=(); ROW_VER=(); ROW_NOTE=(); ROW_WARN=(); }
row_add() { ROW_KEY[$N]=$1; ROW_NAME[$N]=$2; ROW_MARK[$N]=""; ROW_VER[$N]=""; ROW_NOTE[$N]=""; ROW_WARN[$N]=""; N=$((N + 1)); }
row_set() { # key mark version note [warn]
  local i=0
  while [ $i -lt $N ]; do
    if [ "${ROW_KEY[$i]}" = "$1" ]; then ROW_MARK[$i]=$2; ROW_VER[$i]=$3; ROW_NOTE[$i]=$4; ROW_WARN[$i]=${5:-}; return; fi
    i=$((i + 1))
  done
}
paint_rows() {
  local i=0 mark
  while [ $i -lt $N ]; do
    mark=${ROW_MARK[$i]}
    if [ -n "$mark" ]; then line "$mark" "${ROW_NAME[$i]}" "${ROW_VER[$i]}" "${ROW_NOTE[$i]}" "${ROW_WARN[$i]}"
    else line "${SPIN[$((TICK % ${#SPIN[@]}))]}" "${ROW_NAME[$i]}" "" "" ""; fi
    i=$((i + 1))
  done
}
TICK=0
# Show the rows until the job in the background is done. `take` reads what it wrote so far.
watch_rows() { # pid, file, take
  local pid=$1 file=$2 take=$3
  if [ -n "$FANCY" ]; then
    hide_cursor; paint_rows
    while kill -0 "$pid" 2>/dev/null; do
      sleep 0.08; TICK=$((TICK + 1)); "$take" "$file"; up $N; paint_rows
    done
    wait "$pid" 2>/dev/null; "$take" "$file"; finish_rows; up $N; paint_rows; show_cursor
  else wait "$pid" 2>/dev/null; "$take" "$file"; finish_rows; paint_rows; fi
}
finish_rows() { local i=0; while [ $i -lt $N ]; do [ -n "${ROW_MARK[$i]}" ] || { ROW_MARK[$i]=$BAD; ROW_NOTE[$i]="couldn${APOS}t be checked"; }; i=$((i + 1)); done; }
# A single line that turns while a job in the background runs. Gives back how that ended.
turn() { # pid, words
  local pid=$1
  if [ -n "$FANCY" ]; then
    hide_cursor
    while kill -0 "$pid" 2>/dev/null; do
      fit "$2" $((WIDE - 6)); printf '\r  %s%s%s  %s\033[K' "$AMBER" "${SPIN[$((TICK % ${#SPIN[@]}))]}" "$R" "$CUT"
      TICK=$((TICK + 1)); sleep 0.08
    done
    printf '\r\033[K'; show_cursor
  fi
  wait "$pid" 2>/dev/null
}
mb() { local t=$(($1 * 10 / 1000000)); printf '%d.%d' $((t / 10)) $((t % 10)); }
size_of() { local n=0; [ ! -f "$1" ] || n=$(wc -c <"$1"); printf '%d' $((n + 0)); }
progress() { # pid, file, bytes
  local pid=$1 have=0 width full bar rest i
  [ -n "$FANCY" ] || { wait "$pid"; return; }
  hide_cursor
  while :; do
    local alive=1; kill -0 "$pid" 2>/dev/null || alive=""
    have=$(size_of "$2"); [ "$have" -le "$3" ] || have=$3
    width=$((WIDE - 36)); [ $width -le 40 ] || width=40; [ $width -ge 8 ] || width=8
    full=$((have * width / $3)); bar=""; rest=""; i=0
    while [ $i -lt $width ]; do if [ $i -lt $full ]; then bar="$bar$FULL"; else rest="$rest$REST"; fi; i=$((i + 1)); done
    printf '\r  %s%s%s%s%s  %s%s of %s MB%s\033[K' "$AMBER" "$bar" "$G" "$rest" "$R" "$G" "$(mb "$have")" "$(mb "$3")" "$R"
    [ -n "$alive" ] || break
    sleep 0.08
  done
  printf '\r\033[K'; show_cursor
  wait "$pid"
}
# macOS has no `timeout`.
limit() { if command -v timeout >/dev/null 2>&1; then timeout "$@"; elif command -v perl >/dev/null 2>&1; then perl -e 'alarm shift; exec @ARGV or exit 127' "$@"; else shift; "$@"; fi; }
# The same, away from this terminal. To find out what the app will see, Orson starts your shell, and a shell takes over the terminal it's in.
apart() { if command -v setsid >/dev/null 2>&1 && command -v timeout >/dev/null 2>&1; then exec setsid -w timeout "$@"; elif command -v perl >/dev/null 2>&1; then exec perl -MPOSIX=setsid -e 'setsid(); alarm shift; exec @ARGV or exit 127' "$@"; else shift; exec "$@"; fi; }

# ---- Ending

# Not called TMP: Windows looks there for its folder for temporary files, and its installer gets what this one has.
SCRATCH=""; JOB=""; JOB_GROUP=""
clean_up() {
  local code=$?
  trap - EXIT INT TERM HUP
  [ -z "$JOB_GROUP" ] || kill -TERM -- "-$JOB_GROUP" 2>/dev/null
  [ -z "$JOB" ] || kill "$JOB" 2>/dev/null
  # Put the old app back if this ends between taking it away and putting the new one there.
  if [ -n "${OLD:-}" ] && [ -d "$OLD" ] && [ ! -e "$APP" ]; then mv "$OLD" "$APP" 2>/dev/null; fi
  if [ -n "$FANCY" ]; then printf '\033[0m'; show_cursor; fi
  [ -z "$TTY" ] || stty echo icanon <&3 2>/dev/null
  case "$SCRATCH" in */orson-install.*) rm -rf "$SCRATCH" ;; esac
  exit $code
}
stopped() { printf '\n'; say "Stopped. ${G}Run it again whenever you like.$R"; exit 130; }
fail() { # what, and what to do about it
  gap; printf '  %s%s%s  %s\n' "$RED" "$BAD" "$R" "$1"; shift
  while [ $# -gt 0 ]; do printf '     %s%s%s\n' "$G" "$1" "$R"; shift; done
  gap; exit 1
}

# ---- Asking

key() {
  local rest=""
  KEY=""
  IFS= read -rsn1 KEY <&3 || { KEY=quit; return; }
  case "$KEY" in
    $'\033') IFS= read -rsn2 -t 1 rest <&3; case "$rest" in "[A"|OA) KEY=up ;; "[B"|OB) KEY=down ;; "[C"|OC) KEY=right ;; "[D"|OD) KEY=left ;; *) KEY=other ;; esac ;;
    "") KEY=enter ;; " ") KEY=space ;; k) KEY=up ;; j) KEY=down ;; h) KEY=left ;; l) KEY=right ;;
  esac
}
# Yes or no, with yes chosen to start with unless told otherwise.
yes_no() { # question, yes, no, [no]
  local on=1 a b
  [ "${4:-}" != no ] || on=0
  [ -n "$ASK" ] || return 1
  hide_cursor
  while :; do
    if [ $on = 1 ]; then a="$AMBER$AT$R $B$2$R"; b="  $G$3$R"; else a="  $G$2$R"; b="$AMBER$AT$R $B$3$R"; fi
    printf '\r  %s   %s   %s\033[K' "$1" "$a" "$b"
    key
    case "$KEY" in left|right|up|down|$'\t') on=$((1 - on)) ;; y|Y) on=1; break ;; n|N) on=0; break ;; enter) break ;; q|quit) on=0; break ;; esac
  done
  printf '\r\033[K'; show_cursor
  [ $on = 1 ]
}

# Things to choose from. Kinds: `quiet` runs out of sight, `shown` needs you, `xcode` is Apple's own window.
pick_start() { P=0; P_ID=(); P_KIND=(); P_NAME=(); P_NOTE=(); P_CMD=(); P_ON=(); }
pick_add() { P_ID[$P]=$1; P_KIND[$P]=$2; P_NAME[$P]=$3; P_NOTE[$P]=$4; P_CMD[$P]=$5; P_ON[$P]=$6; P=$((P + 1)); }
choose() {
  local at=0 from=0 room drawn=0 i mark name note cmd left all
  room=$((LINES_ - 9)); [ $room -ge 3 ] || room=3; [ $room -le $P ] || room=$P
  hide_cursor
  while :; do
    [ $at -ge $from ] || from=$at
    [ $at -lt $((from + room)) ] || from=$((at - room + 1))
    up $drawn; drawn=0; i=$from
    while [ $i -lt $((from + room)) ]; do
      if [ "${P_ON[$i]}" = 1 ]; then mark="$AMBER$ON$R"; else mark="$G$OFF$R"; fi
      fit "${P_NAME[$i]}" 32; name=$CUT
      left=$((WIDE - 40)); fit "${P_NOTE[$i]}" $left; trim "$CUT"; note=$CUT
      if [ $i -eq $at ]; then printf '  %s%s%s %s %s%s%s%s%s%s\033[K\n' "$AMBER" "$AT" "$R" "$mark" "$B" "$name" "$R" "$G" "$note" "$R"
      else printf '    %s %s%s%s%s\033[K\n' "$mark" "$name" "$G" "$note" "$R"; fi
      drawn=$((drawn + 1)); i=$((i + 1))
    done
    # What it would run, so nothing is a surprise.
    cmd="Runs: ${P_CMD[$at]}"; [ "${P_KIND[$at]}" != xcode ] || cmd="Opens Apple${APOS}s own installer"
    fit "$cmd" $((WIDE - 4)); trim "$CUT"
    printf '\033[K\n  %s%s%s\033[K\n' "$G" "$CUT" "$R"
    if [ -n "$UTF" ]; then cmd="↑↓ move   space choose   a all   ↵ continue"; else cmd="up/down move   space choose   a all   enter continue"; fi
    printf '  %s%s%s\033[K\n' "$G" "$cmd" "$R"
    drawn=$((drawn + 3))
    key
    case "$KEY" in
      up) at=$(((at + P - 1) % P)) ;; down) at=$(((at + 1) % P)) ;;
      space) P_ON[$at]=$((1 - ${P_ON[$at]})) ;;
      a|A) all=1; i=0; while [ $i -lt $P ]; do [ "${P_ON[$i]}" = 1 ] || all=0; i=$((i + 1)); done
        i=0; while [ $i -lt $P ]; do P_ON[$i]=$((1 - all)); i=$((i + 1)); done ;;
      enter) break ;;
      q|quit) stopped ;;
    esac
  done
  # Leave only what was chosen on the screen.
  up $drawn; printf '\033[J'
  i=0; all=0
  while [ $i -lt $P ]; do [ "${P_ON[$i]}" != 1 ] || { printf '  %s%s%s  %s\n' "$AMBER" "$ON" "$R" "${P_NAME[$i]}"; all=1; }; i=$((i + 1)); done
  [ $all = 1 ] || quiet "Nothing for now. Agents can be set up later, from Agents in $NAME."
  show_cursor
}

# ---- This computer

SYSTEM=""; PLATFORM=""; THIS="this computer"
which_computer() {
  case "$(uname -s)" in
    Darwin) SYSTEM=mac; THIS="this Mac" ;;
    Linux) SYSTEM=linux ;;
    MINGW*|MSYS*|CYGWIN*) SYSTEM=windows ;;
    *) echo "There's a version of $NAME for macOS, Linux and Windows, but not for $(uname -s)." >&2; exit 1 ;;
  esac
}
# Windows has its own installer. The options are the same.
over_to_windows() {
  local beside ps='$f = Join-Path ([IO.Path]::GetTempPath()) "orson-install.ps1"; [Net.ServicePointManager]::SecurityProtocol = "Tls12"; Invoke-WebRequest -UseBasicParsing "'$SITE'/install.ps1" -OutFile $f; & $f @args; exit $LASTEXITCODE'
  # From a copy of the project, it's there already.
  beside="$(dirname "${BASH_SOURCE[0]:-/}")/install.ps1"
  [ ! -f "$beside" ] || ps="& '$(cygpath -wa "$beside" | sed "s/'/''/g")' @args; exit \$LASTEXITCODE"
  local a all=""
  # It has one dash where this has two.
  for a in "$@"; do case "$a" in --*) all="$all -${a#--}" ;; -*) all="$all $a" ;; *) all="$all '$(printf '%s' "$a" | sed "s/'/''/g")'" ;; esac; done
  if [ -t 1 ] && { exec 3</dev/tty; } 2>/dev/null; then exec powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "& { $ps }$all" <&3; fi
  exec powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "& { $ps }$all" </dev/null
}
check_linux() {
  local name v free memory chip
  name=$( . /etc/os-release 2>/dev/null; printf '%s' "${NAME:-Linux}" ); v=$( . /etc/os-release 2>/dev/null; printf '%s' "${VERSION_ID:-}" )
  case "$(uname -m)" in x86_64|amd64) PLATFORM=linux-x64; chip="64-bit Intel or AMD" ;; aarch64|arm64) PLATFORM=linux-arm64; chip="64-bit ARM" ;; *) fail "$NAME needs a 64-bit Intel, AMD or ARM computer. This one is $(uname -m)." ;; esac
  # What nearly every program on Linux is built on. Alpine and a few others use something else.
  free=$(getconf GNU_LIBC_VERSION 2>/dev/null | sed -nE 's/^glibc ([0-9]+)\.([0-9]+).*/\1 \2/p')
  [ -n "$free" ] || fail "$NAME needs a Linux with glibc, such as Ubuntu, Debian, Fedora or Arch."
  { [ "${free% *}" -gt 2 ] || [ "${free#* }" -ge $MIN_GLIBC ]; } || fail "$name $v is too old for $NAME." "It needs glibc 2.$MIN_GLIBC, which is in Ubuntu 22.04, Debian 12, Fedora 36 and anything newer."
  free=$(df -Pk "$HOME" 2>/dev/null | awk 'NR == 2 { print int($4 / 1000000) }'); memory=$(awk '/^MemTotal/ { print int($2 / 1000000 + 0.5) }' /proc/meminfo 2>/dev/null)
  title "This computer"
  line "$OK" "$name" "${v:-Linux}" "$chip" ""
  line "$OK" "Memory" "${memory:-0} GB" "$([ "${memory:-0}" -ge 16 ] || echo "small local models only")" ""
  if [ "${free:-0}" -lt 1 ]; then line "$BAD" "Disk" "less than 1 GB free" "" ""; fail "There isn${APOS}t enough room on the disk." "$NAME needs about 100 MB, and agents need some for copies of your projects."; fi
  line "$OK" "Disk" "$free GB free" "" ""
  DESKTOP=""; [ -z "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ] || DESKTOP=1
  if grep -qi microsoft /proc/version 2>/dev/null; then quiet "This is Linux inside Windows. For projects that are in Windows itself, run the installer there instead."
  elif [ -z "$DESKTOP" ]; then quiet "There${APOS}s no desktop here, so the app can${APOS}t open a window. The orson command works without one."; fi
}
check_mac() {
  local v major chip free memory
  PLATFORM=macos-arm64; DESKTOP=1
  v=$(sw_vers -productVersion 2>/dev/null); major=${v%%.*}
  [ "${major:-0}" -ge $MIN_MACOS ] 2>/dev/null || fail "$NAME needs macOS $MIN_MACOS or newer. This is macOS ${v:-unknown}."
  # A terminal can run as an Intel program on a Mac that isn't one.
  chip=$(uname -m); [ "$(sysctl -n hw.optional.arm64 2>/dev/null)" != 1 ] || chip=arm64
  [ "$chip" = arm64 ] || fail "$NAME needs a Mac with Apple silicon. This one has an Intel chip."
  free=$(df -k "$HOME" 2>/dev/null | awk 'NR == 2 { print int($4 / 1000000) }'); memory=$(($(sysctl -n hw.memsize 2>/dev/null || echo 0) / 1073741824))
  title "This Mac"
  line "$OK" "macOS" "$v" "Apple silicon" ""
  line "$OK" "Memory" "$memory GB" "$([ $memory -ge 16 ] || echo "small local models only")" ""
  if [ "${free:-0}" -lt 1 ]; then line "$BAD" "Disk" "less than 1 GB free" "" ""; fail "There isn${APOS}t enough room on the disk." "$NAME needs about 100 MB, and agents need some for copies of your projects."; fi
  line "$OK" "Disk" "$free GB free" "" ""
}

BREW=""
find_brew() {
  # In this order, because a Mac can have a second Homebrew for Intel programs.
  local b
  for b in /opt/homebrew/bin/brew "$(command -v brew 2>/dev/null)" /usr/local/bin/brew; do if [ -n "$b" ] && [ -x "$b" ]; then BREW=$b; return; fi; done
}
first_number() { printf '%s\n' "$1" | sed -nE 's/^[^0-9]*([0-9]+(\.[0-9]+)+).*/\1/p' | head -1; }
# What this Linux calls things, and how it installs them.
PACKAGES=""
find_packages() {
  if command -v apt-get >/dev/null 2>&1; then PACKAGES=apt; NAMES="webkit=libwebkit2gtk-4.1-0 bwrap=bubblewrap git=git gh=gh"; GET="sudo apt-get update && sudo apt-get install -y"
  elif command -v dnf >/dev/null 2>&1; then PACKAGES=dnf; NAMES="webkit=webkit2gtk4.1 bwrap=bubblewrap git=git gh=gh"; GET="sudo dnf install -y"
  elif command -v pacman >/dev/null 2>&1; then PACKAGES=pacman; NAMES="webkit=webkit2gtk-4.1 bwrap=bubblewrap git=git gh=github-cli"; GET="sudo pacman -S --needed --noconfirm"
  elif command -v zypper >/dev/null 2>&1; then PACKAGES=zypper; NAMES="webkit=libwebkit2gtk-4_1-0 bwrap=bubblewrap git=git gh=gh"; GET="sudo zypper --non-interactive install"; fi
}
package() { local n; for n in $NAMES; do [ "${n%%=*}" != "$1" ] || { printf '%s' "${n#*=}"; return; }; done; }
has_library() { { ldconfig -p || /sbin/ldconfig -p; } 2>/dev/null | grep -qF "$1"; }
# Whether bubblewrap may do its work. Ubuntu doesn't let it, unless it's told to.
can_wrap() { limit 10 bwrap --ro-bind / / --dev /dev --proc /proc --unshare-pid true >/dev/null 2>&1; }
APPARMOR_FROM=/usr/share/apparmor/extra-profiles/bwrap-userns-restrict
APPARMOR_TO=/etc/apparmor.d/bwrap-userns-restrict
# In one go, or two answers at the same moment would end up in each other.
put() { printf '%s\n' "$1$US$2$US$3${4:+$US$4}"; }
look_at_linux() {
  local v v2
  ( if has_library libwebkit2gtk-4.1.so.0; then put webkit ok "" ""; else put webkit missing "" "the window needs it"; fi ) &
  (
    if command -v bwrap >/dev/null 2>&1; then
      v=$(first_number "$(limit 10 bwrap --version 2>/dev/null)")
      if can_wrap; then put bwrap ok "$v" "keeps agents in"; else put bwrap blocked "$v" "this system blocks it"; fi
    else put bwrap missing "" "keeps agents in"; fi
  ) &
  (
    v=$(first_number "$(limit 10 git --version 2>/dev/null)")
    if [ -z "$v" ]; then put git missing "" "Orson needs it"
    elif [ "${v%%.*}" -gt 2 ] || { [ "${v%%.*}" = 2 ] && v2=${v#*.} && [ "${v2%%.*}" -ge 40 ]; }; then put git ok "$v" ""
    else put git old "$v" "teams of agents need 2.40"; fi
  ) &
  look_at_both
  wait
}
look_at_both() {
  (
    if command -v gh >/dev/null 2>&1; then v=$(first_number "$(limit 10 gh --version 2>/dev/null)"); if limit 10 gh auth token >/dev/null 2>&1; then put gh ok "$v" ""; else put gh out "$v" "not signed in"; fi
    else put gh missing "" "for opening pull requests"; fi
  ) &
  (
    if command -v node >/dev/null 2>&1; then put node ok "$(first_number "$(limit 10 node --version 2>/dev/null)")" ""; else put node missing "" "only if your projects use it"; fi
  ) &
}
# Runs in the background. Writes a line for each answer.
look_at_packages() {
  local v v2
  (
    # Asking for git without these would open a window.
    if v=$(xcode-select -p 2>/dev/null) && [ -d "$v" ]; then
      case "$v" in *CommandLineTools*) put tools ok "$(pkgutil --pkg-info=com.apple.pkg.CLTools_Executables 2>/dev/null | sed -nE 's/^version: ([0-9]+\.[0-9]+).*/\1/p')" "" ;; *) put tools ok "" "from Xcode" ;; esac
      v=$(first_number "$(limit 10 git --version 2>/dev/null)")
    else
      put tools missing "" "Orson needs these"
      v=$(command -v git); case "$v" in /usr/bin/git|"") v="" ;; *) v=$(first_number "$(limit 10 "$v" --version 2>/dev/null)") ;; esac
    fi
    if [ -z "$v" ]; then put git missing "" "comes with the tools above"
    elif [ "${v%%.*}" -gt 2 ] || { [ "${v%%.*}" = 2 ] && v2=${v#*.} && [ "${v2%%.*}" -ge 40 ]; }; then put git ok "$v" ""
    else put git old "$v" "teams of agents need 2.40"; fi
  ) &
  look_at_both
  (
    if [ -n "$BREW" ]; then
      put brew ok "$(first_number "$(HOMEBREW_NO_AUTO_UPDATE=1 limit 10 "$BREW" --version 2>/dev/null)")" ""
      # Which of them have a newer version, as far as Homebrew knows without updating itself.
      HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_ENV_HINTS=1 limit 25 "$BREW" outdated --formula --verbose gh node git container ollama 2>/dev/null |
        sed -nE 's/^([a-z]+) \([^)]*\) < ([^ _]+).*/\1 \2/p' | while read -r name to; do
          # Only if it's the one that's used. Many Macs have Apple's git, or a Node from somewhere else.
          case "$(command -v "$name")" in "${BREW%/bin/brew}"/*) put newer "$name" "$to" ;; esac
        done
    else put brew missing "" "installs the extras"; fi
  ) &
  wait
}
MISSING_TOOLS=""; GH=""; OUTDATED=""; NEEDS=""; BLOCKED=""
take_packages() {
  local k s v n mark
  while IFS=$US read -r k s v n; do
    if [ "$k" = newer ]; then case " $OUTDATED" in *" $s="*) ;; *) OUTDATED="$OUTDATED$s=$v " ;; esac; continue; fi
    case "$s" in ok) mark=$OK ;; old) mark=$NEW ;; out) mark=$OUT ;; *) mark=$NONE ;; esac
    [ "$k$s" != toolsmissing ] || { MISSING_TOOLS=1; mark=$BAD; }
    if [ $SYSTEM = linux ]; then
      case "$k$s" in webkitmissing|bwrapmissing|gitmissing) mark=$BAD; case " $NEEDS " in *" $k "*) ;; *) NEEDS="$NEEDS$k " ;; esac ;; bwrapblocked) mark=$BAD; BLOCKED=1 ;; esac
    fi
    [ "$k" != gh ] || GH=$s
    case " $OUTDATED" in *" $k="*) [ "$s" = missing ] || { mark=$NEW; to=${OUTDATED#*"$k="}; v="$v $TO ${to%% *}"; } ;; esac
    row_set "$k" "$mark" "$v" "$n"
  done <"$1"
}
check_packages() {
  local to
  title "Tools and packages"
  row_start
  : >"$SCRATCH/packages"
  if [ $SYSTEM = linux ]; then
    find_packages
    row_add webkit "WebKitGTK"; row_add bwrap "bubblewrap"; row_add git "Git"; row_add gh "GitHub CLI"; row_add node "Node"
    look_at_linux >"$SCRATCH/packages" 2>/dev/null & JOB=$!
  else
    find_brew
    row_add tools "Command Line Tools"; row_add git "Git"; row_add gh "GitHub CLI"; row_add node "Node"; row_add brew "Homebrew"
    look_at_packages >"$SCRATCH/packages" 2>/dev/null & JOB=$!
  fi
  watch_rows $JOB "$SCRATCH/packages" take_packages; JOB=""
}

# ---- Getting Orson

get() { # address, file
  curl -fsSL --proto "$PROTO" --proto-redir "$PROTO" --retry 2 --connect-timeout 15 "$1" -o "$2" 2>>"$LOG"
}
sha() { if command -v sha256sum >/dev/null 2>&1; then sha256sum "$1"; else shasum -a 256 "$1"; fi | cut -d' ' -f1; }
# Where things are in the app. On a Mac it's a bundle, on Linux a folder.
command_in() { if [ $SYSTEM = mac ]; then printf '%s' "$1/Contents/MacOS/orson"; else printf '%s' "$1/orson"; fi; }
version_at() { if [ $SYSTEM = linux ]; then head -1 "$1/VERSION" 2>/dev/null; return; fi; /usr/bin/plutil -extract CFBundleShortVersionString raw -o - "$1/Contents/Info.plist" 2>/dev/null; }
id_at() { if [ $SYSTEM = linux ]; then [ ! -f "$1/VERSION" ] || [ ! -f "$1/orson-code" ] || printf '%s' "$ID"; return; fi; /usr/bin/plutil -extract CFBundleIdentifier raw -o - "$1/Contents/Info.plist" 2>/dev/null; }
older() { # is $1 older than $2
  local a b i=0 x=$1 y=$2
  while [ $i -lt 3 ]; do
    a=${x%%.*}; b=${y%%.*}; a=${a%%[!0-9]*}; b=${b%%[!0-9]*}
    [ "${a:-0}" -ge "${b:-0}" ] || return 0
    [ "${a:-0}" -le "${b:-0}" ] || return 1
    case "$x" in *.*) x=${x#*.} ;; *) x=0 ;; esac; case "$y" in *.*) y=${y#*.} ;; *) y=0 ;; esac
    i=$((i + 1))
  done
  return 1
}
find_app() {
  local d
  if [ $SYSTEM = linux ]; then APP="${DIR:-${XDG_DATA_HOME:-$HOME/.local/share}}/orson-code"
  elif [ -n "$DIR" ]; then APP="$DIR/$NAME.app"
  else
    APP="/Applications/$NAME.app"
    # Without the right to change that folder there's a personal one.
    [ -w /Applications ] || APP="$HOME/Applications/$NAME.app"
    for d in /Applications "$HOME/Applications"; do if [ -d "$d/$NAME.app" ] && [ -w "$d" ]; then APP="$d/$NAME.app"; break; fi; done
  fi
  HERE=""
  if [ -e "$APP" ]; then
    # Something else could have that name.
    [ "$(id_at "$APP")" = "$ID" ] || fail "There${APOS}s something else at $APP." "Move it away, or choose another folder with --dir."
    HERE=$(version_at "$APP")
  fi
}
fetch() {
  local k v file="" sum="" size="" pid
  title "Download"
  find_app
  get "$FROM/latest.txt" "$SCRATCH/latest" & turn $! "Looking for the newest version" || fail "Couldn${APOS}t reach ${FROM#https://}." "Check your connection, then run this again."
  # Only these are read, and only in the shape they should have.
  while IFS='=' read -r k v; do
    case "$k" in version) VERSION=$v ;; "$PLATFORM") file=${v%% *}; v=${v#* }; size=${v%% *}; sum=${v#* } ;; esac
  done <"$SCRATCH/latest"
  case "$VERSION" in ""|*[!0-9A-Za-z.-]*) VERSION="" ;; esac
  case "$file" in ""|*[!0-9A-Za-z._/-]*|*..*|/*) file="" ;; esac
  case "$sum" in *[!0-9a-f]*) sum="" ;; esac
  case "$size" in ""|0*|*[!0-9]*) size="" ;; esac
  [ -z "$VERSION" ] || grep -q "^$PLATFORM=" "$SCRATCH/latest" || fail "$NAME $VERSION isn${APOS}t there for this kind of computer yet." "It would be called $PLATFORM. Please try again later."
  [ -n "$VERSION" ] && [ -n "$file" ] && [ ${#sum} = 64 ] && [ -n "$size" ] || fail "The list of versions at ${FROM#https://} doesn${APOS}t make sense." "That${APOS}s our mistake, not yours. Please try again later."

  if [ -n "$HERE" ] && ! older "$HERE" "$VERSION" && [ -z "$FORCE" ]; then
    line "$OK" "$NAME" "$HERE" "already the newest" ""; SOURCE=$APP; FRESH=""; return
  fi
  get "$FROM/$file" "$SCRATCH/app.tar.gz" & pid=$!
  progress $pid "$SCRATCH/app.tar.gz" "$size" || fail "The download didn${APOS}t finish." "Run this again to start over."
  [ "$(sha "$SCRATCH/app.tar.gz")" = "$sum" ] || fail "The download isn${APOS}t what it should be, so nothing was installed." "Please try again. If it keeps happening, something is changing it on the way."
  mkdir "$SCRATCH/new" && tar -xzf "$SCRATCH/app.tar.gz" -C "$SCRATCH/new" 2>>"$LOG" || fail "The download couldn${APOS}t be unpacked."
  if [ $SYSTEM = linux ]; then SOURCE="$SCRATCH/new/orson-code"; else SOURCE="$SCRATCH/new/$NAME.app"; fi; FRESH=1
  [ "$(id_at "$SOURCE")" = "$ID" ] && { [ $SYSTEM = linux ] || codesign --verify --deep --strict "$SOURCE" 2>>"$LOG"; } || fail "The app in the download is damaged, so nothing was installed."
  if [ -n "$HERE" ] && [ "$HERE" != "$VERSION" ]; then line "$NEW" "$NAME" "$HERE $TO $VERSION" "downloaded and checked" ""; else line "$OK" "$NAME" "$VERSION" "downloaded and checked" ""; fi
}

# ---- Agents

A_ID=(); A_NAME=(); A_STATE=(); A_VER=(); A_NEW=(); A_CMD=(); A_UPDATE=(); A=0
take_agents() {
  local id name state version newer note cmd page update mark show warn
  local i
  while IFS=$US read -r id name state version newer note cmd page update; do
    # In the order of the rows, whoever answers first.
    i=0; while [ $i -lt $N ] && [ "${ROW_KEY[$i]}" != "$id" ]; do i=$((i + 1)); done
    [ $i -lt $N ] || continue
    A_ID[$i]=$id; A_NAME[$i]=$name; A_STATE[$i]=$state; A_VER[$i]=$version; A_NEW[$i]=$newer; A_CMD[$i]=$cmd; A_UPDATE[$i]=$update
    show=$version; [ -z "$newer" ] || show="$version $TO $newer"; warn=""
    case "$state" in
      ready) mark=$OK; [ -z "$note" ] || [ "$id" = vm ] || [ "$id" = local ] || note="" ;;
      old) mark=$NEW; [ -z "$note" ] || note="has to be updated" ;;
      out) mark=$OUT; note="not signed in" ;;
      missing) mark=$NONE; note="not installed" ;;
      off) mark=$OUT; note="not running" ;;
      *) mark=$BAD ;;
    esac
    # Muse Code can't say whether it's signed in.
    [ "$id$state" != museready ] || note="sign-in can${APOS}t be checked"
    row_set "$id" "$mark" "$show" "$note" "$warn"
  done <"$1"
}
check_agents() {
  title "Agents"
  row_start
  row_add claude "Claude Code"; row_add codex "Codex"; row_add antigravity "Antigravity"; row_add grok "Grok Build"; row_add muse "Muse Code"; row_add devin "Devin"; row_add opencode "OpenCode"; row_add hermes "Hermes Agent"; row_add local "Local models"; row_add vm "Throwaway VMs"
  A=$N; local i=0; while [ $i -lt $N ]; do A_ID[$i]=""; A_NAME[$i]=""; A_STATE[$i]=""; A_VER[$i]=""; A_NEW[$i]=""; A_CMD[$i]=""; A_UPDATE[$i]=""; i=$((i + 1)); done
  : >"$SCRATCH/agents"
  # Orson looks for them itself, so this list is what the app will see.
  apart 60 "$(command_in "$SOURCE")" check </dev/null >"$SCRATCH/agents" 2>>"$LOG" & JOB=$!
  watch_rows $JOB "$SCRATCH/agents" take_agents; JOB=""
}
# Ubuntu has a rule for bubblewrap, but doesn't turn it on. It lets it make a sandbox, and nothing in one gets more rights.
has_rule() { [ -d /etc/apparmor.d ] && [ "$PACKAGES" = apt ]; }
wrap_rule() {
  local get=""
  [ -f $APPARMOR_FROM ] || get="sudo apt-get update && sudo apt-get install -y apparmor-profiles && "
  printf '%s' "${get}sudo cp $APPARMOR_FROM $APPARMOR_TO && sudo apparmor_parser -r $APPARMOR_TO"
}
offer() {
  local i ready=0 to
  pick_start
  [ -z "$MISSING_TOOLS" ] || pick_add tools xcode "Install Command Line Tools" "Orson needs these" "xcode-select --install" 1
  if [ -n "$NEEDS" ] && [ -n "$PACKAGES" ]; then
    i=""; for to in $NEEDS; do i="$i $(package "$to")"; done
    pick_add system shown "Install what $NAME needs" "${i# }" "$GET$i" 1
  fi
  if [ -n "$BLOCKED" ] && has_rule; then pick_add wrap shown "Let bubblewrap keep agents in" "with a rule Ubuntu has for it" "$(wrap_rule)" 1; fi
  i=0; while [ $i -lt $A ]; do
    [ "${A_STATE[$i]}" != ready ] || [ "${A_ID[$i]}" = vm ] || [ "${A_ID[$i]}" = local ] || ready=$((ready + 1))
    if [ -n "${A_UPDATE[$i]}" ]; then pick_add "${A_ID[$i]}" quiet "Update ${A_NAME[$i]}" "${A_VER[$i]} $TO ${A_NEW[$i]}" "${A_UPDATE[$i]}" 1
    elif [ "${A_STATE[$i]}" = old ]; then pick_add "${A_ID[$i]}" quiet "Update ${A_NAME[$i]}" "${A_VER[$i]}" "${A_CMD[$i]}" 1; fi
    i=$((i + 1))
  done
  for to in $OUTDATED; do
    case "${to%%=*}" in gh) i="GitHub CLI" ;; node) i="Node" ;; git) i="Git" ;; container) i="Apple container" ;; ollama) i="Ollama" ;; *) continue ;; esac
    pick_add "brew-${to%%=*}" quiet "Update $i" "to ${to#*=}" "$BREW upgrade ${to%%=*}" 0
  done
  i=0; while [ $i -lt $A ]; do [ "${A_STATE[$i]}" != out ] || pick_add "${A_ID[$i]}" shown "Sign in to ${A_NAME[$i]}" "with your own account" "${A_CMD[$i]}" 0; i=$((i + 1)); done
  [ "$GH" != out ] || pick_add gh shown "Sign in to GitHub" "for opening pull requests" "gh auth login" 0
  i=0; while [ $i -lt $A ]; do
    case "${A_STATE[$i]}${A_CMD[$i]:+-}" in
      missing-) case "${A_ID[$i]}" in local) to="Install Ollama" ;; vm) to="Install Apple container" ;; *) to="Install ${A_NAME[$i]}" ;; esac
        case "${A_ID[$i]}" in local) i2="free models that stay on $THIS" ;; vm) i2="for testing away from $THIS" ;; *) i2="needs an account" ;; esac
        [ "${A_ID[$i]}" != opencode ] || i2="has free models"
        pick_add "${A_ID[$i]}" quiet "$to" "$i2" "${A_CMD[$i]}" 0 ;;
      off-) pick_add "${A_ID[$i]}" quiet "Start throwaway VMs" "for testing away from $THIS" "${A_CMD[$i]}" 0 ;;
    esac
    i=$((i + 1))
  done
  [ "$GH" != missing ] || [ -z "$BREW" ] || pick_add brew-gh quiet "Install GitHub CLI" "for opening pull requests" "$BREW install gh" 0
  [ "$GH" != missing ] || [ -z "$PACKAGES" ] || pick_add gh-package shown "Install GitHub CLI" "for opening pull requests" "$GET $(package gh)" 0
  [ $P -gt 0 ] || return 0
  title "What should be set up?"
  if [ $ready = 0 ]; then quiet "Orson needs at least one agent. Local models count too."; else quiet "All of this is optional. Agents can be set up from inside $NAME as well."; fi
  gap; choose
}

# ---- Setting up

put_app() {
  local dir=${APP%/*} here
  [ -n "$FRESH" ] || return 0
  mkdir -p "$dir" 2>/dev/null; [ -w "$dir" ] || fail "$dir can${APOS}t be changed." "Choose another folder with --dir, for example --dir ~/Applications."
  if [ -n "$HERE" ] && running; then
    if [ -n "$ASK" ]; then
      say "$NAME is open. ${G}Quit it, and this goes on by itself.$R"
      ( while running; do sleep 0.4; done ) & JOB=$!
      turn $JOB "Waiting for $NAME to quit"; JOB=""
      [ -z "$FANCY" ] || { up 1; printf '\033[J'; }
    else RESTART=1; fi
  fi
  # First next to where it goes, so the swap itself takes no time.
  here="$dir/.orson-code-new.$$"
  if [ $SYSTEM = mac ]; then ditto "$SOURCE" "$here" 2>>"$LOG"; else cp -R "$SOURCE" "$here" 2>>"$LOG"; fi & turn $! "Installing" || { rm -rf "$here"; fail "The app couldn${APOS}t be copied to $dir." "See $LOG"; }
  if [ -n "$HERE" ]; then
    OLD="$dir/.orson-code-old.$$"
    if ! mv "$APP" "$OLD" 2>>"$LOG"; then
      OLD=""; rm -rf "$here"
      [ $SYSTEM = mac ] || fail "The version that${APOS}s there couldn${APOS}t be replaced." "See $LOG"
      fail "macOS didn${APOS}t let your terminal replace the app." "Allow it in System Settings, under Privacy & Security, App Management." "Then run this again."
    fi
  fi
  if ! mv "$here" "$APP" 2>>"$LOG"; then rm -rf "$here"; fail "The app couldn${APOS}t be put in $dir."; fi
  if [ -n "${OLD:-}" ]; then rm -rf "$OLD"; OLD=""; fi
  [ $SYSTEM = mac ] || put_in_menu
  tilde "$APP"; line "$OK" "$NAME" "$VERSION" "in $CUT" ""
}
# So a Linux desktop lists it with the other programs.
put_in_menu() {
  local data="${XDG_DATA_HOME:-$HOME/.local/share}" size path
  for size in 32x32 128x128 256x256; do
    mkdir -p "$data/icons/hicolor/$size/apps" && cp "$APP/icons/$size.png" "$data/icons/hicolor/$size/apps/orson-code.png"
  done 2>>"$LOG"
  # A path in this kind of file goes between quotes, with a few characters marked twice.
  path=$(printf '%s' "$APP/orson-code" | sed 's/["`$\\]/\\\\&/g; s/%/%%/g')
  { mkdir -p "$data/applications" && cat >"$data/applications/orson-code.desktop" <<EOF
[Desktop Entry]
Type=Application
Name=$NAME
Comment=Every coding agent in one place
Exec="$path"
Icon=orson-code
Terminal=false
Categories=Development;
StartupWMClass=orson-code
EOF
  } 2>>"$LOG" || quiet "It couldn${APOS}t be added to the menu. To open it, run $APP/orson-code"
  ! command -v update-desktop-database >/dev/null 2>&1 || update-desktop-database -q "$data/applications" 2>>"$LOG"
}
# The `orson` command is in the app, so a link is enough and updates come along by themselves.
put_command() {
  local from bin="$HOME/.local/bin" to now="" other
  from=$(command_in "$APP")
  [ -x "$from" ] || return 0
  to="$bin/orson"; COMMAND=1
  [ ! -L "$to" ] || now=$(readlink "$to")
  if [ "$now" != "$from" ]; then
    [ -n "$FRESH" ] || [ $P -gt 0 ] || title "Setting up"
    # Only a link into an Orson app is ours to replace.
    case "$now" in */"$NAME.app/Contents/MacOS/orson"|*/orson-code/orson) ;; *) if [ -e "$to" ] || [ -L "$to" ]; then COMMAND=""; line "$NONE" "orson" "for the terminal" "~/.local/bin/orson is taken" ""; return 0; fi ;; esac
    if ! { mkdir -p "$bin" && ln -sfn "$from" "$to"; } 2>>"$LOG"; then COMMAND=""; FAILED=1; line "$BAD" "orson" "for the terminal" "couldn${APOS}t be put in ~/.local/bin" ""; return 0; fi
  fi
  line "$OK" "orson" "for the terminal" "in ~/.local/bin" ""
  case ":$USER_PATH:" in
    *":$bin:"*)
      other=$(PATH=$USER_PATH; command -v orson 2>/dev/null)
      [ "$other" = "$to" ] || { COMMAND=""; quiet "Typing orson starts ${other:-something else}, which comes first in your PATH."; } ;;
    *) add_path "$bin" ;;
  esac
}
# So the terminal finds it. Changing how someone's shell starts is for them to decide.
add_path() {
  local bin=$1 file="" words="export PATH=\"\$PATH:\$HOME/.local/bin\""
  case "${SHELL##*/}" in
    zsh) file="${ZDOTDIR:-$HOME}/.zshrc" ;;
    # A login shell only reads the first of these there is, and Terminal opens login shells.
    bash) if [ $SYSTEM = linux ]; then file="$HOME/.bashrc"; else for file in "$HOME/.bash_profile" "$HOME/.bash_login" "$HOME/.profile" "$HOME/.bash_profile"; do [ ! -e "$file" ] || break; done; fi ;;
    fish) file="${XDG_CONFIG_HOME:-$HOME/.config}/fish/conf.d/orson.fish"; words="fish_add_path --append \$HOME/.local/bin" ;;
  esac
  COMMAND=later
  # Another installer may have done it already, and this terminal is from before.
  if [ -n "$file" ] && grep -qF "$words" "$file" 2>/dev/null; then return 0; fi
  if [ -n "$file" ]; then
    tilde "$file"
    if yes_no "Add ~/.local/bin to your PATH in $CUT/${file##*/}, so typing orson works?" Yes No; then
      if { mkdir -p "${file%/*}" && printf '\n# Orson Code\n%s\n' "$words" >>"$file"; } 2>>"$LOG"; then line "$OK" "PATH" "~/.local/bin" "added in $CUT/${file##*/}" ""; return 0; fi
      FAILED=1; line "$BAD" "PATH" "~/.local/bin" "$CUT/${file##*/} can${APOS}t be changed" ""
    fi
  fi
  COMMAND=""
  quiet "To use orson in your terminal, add ~/.local/bin to your PATH${file:+. In ${file##*/}: $words}"
}
running() {
  local at="$APP/orson-code"
  [ $SYSTEM != mac ] || at="$APP/Contents/MacOS/orson-code"
  pgrep -f "^$(printf '%s' "$at" | sed 's/[][\\.*^$()+?{}|]/\\&/g')" >/dev/null 2>&1
}
tilde() { local d=${1%/*}; case "$d" in "$HOME"/*) CUT="~${d#"$HOME"}" ;; "$HOME") CUT="~" ;; /Applications) CUT="Applications" ;; *) CUT=$d ;; esac; }

# Out of sight and without a terminal of its own, so nothing can ask questions behind the spinner.
quietly() { # command, words
  local status
  : >"$SCRATCH/out"
  if command -v setsid >/dev/null 2>&1; then
    # In the background it doesn't split off, so its number is that of the group as well.
    setsid /bin/bash -c "$1" </dev/null >"$SCRATCH/out" 2>&1 & JOB=$!; JOB_GROUP=$JOB
  elif command -v perl >/dev/null 2>&1; then
    perl -MPOSIX=setsid -e 'setsid(); exec @ARGV or exit 127' /bin/bash -c "$1" </dev/null >"$SCRATCH/out" 2>&1 & JOB=$!; JOB_GROUP=$JOB
  else /bin/bash -c "$1" </dev/null >"$SCRATCH/out" 2>&1 & JOB=$!; fi
  turn $JOB "$2"; status=$?
  JOB=""; JOB_GROUP=""
  { printf '\n$ %s\n' "$1"; cat "$SCRATCH/out"; } >>"$LOG"
  return $status
}
openly() { # command
  local width=$((WIDE - 4)) rule="" status
  while [ ${#rule} -lt $width ]; do rule="$rule$REST"; done
  printf '  %s%s%s\n' "$G" "$rule" "$R"
  /bin/bash -c "$1" <&3; status=$?
  stty sane <&3 2>/dev/null; printf '%s\n  %s%s%s\n' "$R" "$G" "$rule" "$R"
  return $status
}
last_words() { tr '\r' '\n' <"$SCRATCH/out" | sed -E $'s/\033\\[[0-9;?]*[A-Za-z]//g' | grep -v '^[[:space:]]*$' | tail -3; }
# How one of them is now, going by Orson.
look_again() { # id, words
  STATE=""; NOW=""; NOTE=""; SIGN=""
  apart 45 "$(command_in "$APP")" check "$1" </dev/null >"$SCRATCH/again" 2>>"$LOG" & JOB=$!
  turn $JOB "$2"; JOB=""
  IFS=$US read -r _ _ STATE NOW _ NOTE SIGN _ <"$SCRATCH/again"
}
DONE_ANY=""
wrapped() { if can_wrap; then BLOCKED=""; line "$OK" "bubblewrap" "" "can keep agents in" ""; else line "$BAD" "bubblewrap" "" "is still blocked" ""; FAILED=1; fi; }
set_up() { # index
  local id=${P_ID[$1]} kind=${P_KIND[$1]} name=${P_NAME[$1]} cmd=${P_CMD[$1]} who l
  who=${name#Update }; who=${who#Install }; who=${who#Start }; who=${who#Sign in to }
  if [ "$kind" = xcode ]; then
    xcode-select --install >>"$LOG" 2>&1
    ( until xcode-select -p >/dev/null 2>&1; do sleep 2; done ) & JOB=$!
    turn $JOB "Waiting for Apple${APOS}s installer. Look for its window."; JOB=""
    line "$OK" "$who" "" "installed" ""; return
  fi
  if [ "$kind" = shown ]; then
    say "$B$name$R"; quiet "This part is between you and them. Orson never sees it."
    openly "$cmd"
  else
    case "$name" in Update*) l="Updating $who" ;; Start*) l="Starting $who" ;; *) l="Installing $who" ;; esac
    if ! quietly "$cmd" "$l"; then
      line "$BAD" "$who" "" "didn${APOS}t work" ""
      last_words | while IFS= read -r l; do fit "$l" $((WIDE - 7)); trim "$CUT"; printf '     %s%s%s\n' "$G" "$CUT" "$R"; done
      # Some only work if they can ask for something, such as your Mac's password.
      yes_no "Try again where you can see it?" Yes No || { FAILED=1; return; }
      openly "$cmd" || { line "$BAD" "$who" "" "still didn${APOS}t work" ""; FAILED=1; return; }
    fi
  fi
  case "$id" in
    brew-*) line "$OK" "$who" "" "done" ""; return ;;
    gh-package) if command -v gh >/dev/null 2>&1; then line "$OK" "GitHub CLI" "" "done" ""; else line "$BAD" "GitHub CLI" "" "still isn${APOS}t there" ""; FAILED=1; fi; return ;;
    system)
      l=""
      for who in $NEEDS; do case $who in webkit) has_library libwebkit2gtk-4.1.so.0 || l="$l WebKitGTK" ;; *) command -v $who >/dev/null 2>&1 || l="$l $who" ;; esac; done
      if [ -n "$l" ]; then line "$BAD" "Packages" "" "still missing:$l" ""; FAILED=1; else line "$OK" "Packages" "" "installed" ""; NEEDS=""; fi
      # Now that bubblewrap is there, it may turn out that it isn't allowed to work.
      if [ -z "$BLOCKED" ] && command -v bwrap >/dev/null 2>&1 && ! can_wrap; then
        BLOCKED=1
        if has_rule; then
          l=$(wrap_rule); quiet "This system doesn${APOS}t let bubblewrap keep anything in yet. Ubuntu has a rule for it that isn${APOS}t turned on. This does that: $l"
          if yes_no "Turn it on?" Yes No; then openly "$l"; wrapped; fi
        fi
      fi
      return ;;
    wrap) wrapped; return ;;
    gh) if gh auth token >/dev/null 2>&1; then line "$OK" "GitHub" "" "signed in" ""; else line "$OUT" "GitHub" "" "not signed in" ""; fi; return ;;
  esac
  look_again "$id" "Checking $who"
  if [ "${name#Update }" != "$name" ] && [ "$STATE" != missing ] && [ -n "$NOW" ]; then
    if [ "$NOW" = "${P_NOTE[$1]%% *}" ]; then line "$OUT" "$who" "$NOW" "still this version" ""; else line "$OK" "$who" "$NOW" "updated" ""; fi
    return
  fi
  case "$STATE" in
    ready|old) line "$OK" "$who" "$NOW" "ready" "" ;;
    out)
      line "$OUT" "$who" "$NOW" "not signed in" ""
      # Unless it's on the list anyway, or was just tried.
      if [ "$kind" != shown ] && [ -n "$SIGN" ] && ! listed "$id" shown && yes_no "Sign in to $who now?" Yes Later; then openly "$SIGN"; look_again "$id" "Checking $who"; if [ "$STATE" = ready ] || [ "$STATE" = old ]; then line "$OK" "$who" "$NOW" "signed in" ""; else line "$OUT" "$who" "$NOW" "not signed in" ""; fi; fi ;;
    missing) line "$BAD" "$who" "" "still isn${APOS}t there" ""; FAILED=1 ;;
    *) fit "$NOTE" 60; trim "$CUT"; line "$BAD" "$who" "$NOW" "$CUT" ""; FAILED=1 ;;
  esac
}
listed() { local i=0; while [ $i -lt $P ]; do [ "${P_ID[$i]}" != "$1" ] || [ "${P_KIND[$i]}" != "$2" ] || [ "${P_ON[$i]}" != 1 ] || return 0; i=$((i + 1)); done; return 1; }

finish() {
  local ready=0 i=0
  gap
  if [ -n "$FAILED" ]; then tilde "$LOG"; say "$NAME is installed."; quiet "What went wrong with the rest is in $CUT/${LOG##*/}"
  elif [ -n "$FRESH$DONE_ANY" ]; then say "${GREEN}$OK$R  ${B}All set.$R"
  else say "${GREEN}$OK$R  ${B}Everything is up to date.$R"; fi
  [ -z "${RESTART:-}" ] || quiet "$NAME was open. Quit and reopen it to get the new version."
  case "${COMMAND:-}" in 1) say "${G}In a terminal, type$R orson ${G}in any project.$R" ;; later) say "${G}In a new terminal, type$R orson ${G}in any project.$R" ;; esac
  say "${G}Run this again any time to update.$R"
  gap
  if [ -z "$DESKTOP" ] || running; then return; fi
  if [ $SYSTEM = linux ] && ldd "$APP/orson-code" 2>/dev/null | grep -q 'not found'; then return; fi
  if yes_no "Open $NAME now?" Yes Later; then
    if [ $SYSTEM = mac ]; then open "$APP"; else setsid "$APP/orson-code" >/dev/null 2>&1 </dev/null & fi
    say "${G}Opening $NAME$DOTS$R"; gap
  fi
}

main() {
  YES=""; CHECK=""; DIR=""; FORCE=""; FROM=${ORSON_FROM:-$FILES}; DESKTOP=""; FAILED=""; VERSION=""; HERE=""; FRESH=""; SOURCE=""; APP=""
  which_computer
  [ $SYSTEM != windows ] || over_to_windows "$@"
  while [ $# -gt 0 ]; do
    case "$1" in
      --check) CHECK=1 ;; --yes|-y) YES=1 ;; --force) FORCE=1 ;; --help|-h) usage; exit 0 ;;
      --dir|--from) [ $# -ge 2 ] || { echo "$1 needs something after it" >&2; exit 2; }; if [ "$1" = --dir ]; then DIR=${2%/}; else FROM=${2%/}; fi; shift ;;
      *) echo "There's no option $1. Try --help." >&2; exit 2 ;;
    esac
    shift
  done
  case "$DIR" in ""|/*) ;; *) DIR="$PWD/$DIR" ;; esac
  # Encrypted, or from this computer. Nothing else.
  case "$FROM" in https://*) PROTO="=https" ;; http://127.0.0.1:*|http://localhost:*) PROTO="=http" ;; /*) FROM="file://$FROM"; PROTO="=file" ;; file:///*) PROTO="=file" ;; *) echo "--from has to be an https address or a full path" >&2; exit 2 ;; esac
  FROM=$(printf '%s' "$FROM" | sed 's/ /%20/g')

  set_up_terminal
  trap clean_up EXIT; trap stopped INT TERM HUP
  [ "$(id -u)" != 0 ] || fail "Please run this without sudo." "It installs for you, not for the whole computer, and asks if it ever needs more."
  SCRATCH=$(mktemp -d "${TMPDIR:-/tmp}/orson-install.XXXXXX") || fail "There${APOS}s no room for temporary files."
  if [ -n "$CHECK" ]; then LOG="$SCRATCH/log"; else if [ $SYSTEM = mac ]; then LOG="$HOME/Library/Logs/$NAME/install.log"; else LOG="${XDG_STATE_HOME:-$HOME/.local/state}/orson-code/install.log"; fi; mkdir -p "${LOG%/*}" 2>/dev/null && : >"$LOG" 2>/dev/null || LOG="$SCRATCH/log"; fi
  USER_PATH=$PATH
  # Where makers' installers tend to put things. New ones aren't in this terminal's PATH yet.
  export PATH="$PATH:$HOME/.local/bin:$HOME/.opencode/bin:$HOME/.grok/bin" NONINTERACTIVE=1 CODEX_NON_INTERACTIVE=1 HOMEBREW_NO_ENV_HINTS=1

  banner
  if [ $SYSTEM = linux ]; then check_linux; else check_mac; fi
  check_packages
  fetch
  check_agents
  if [ -n "$CHECK" ]; then gap; say "${G}This was only a look. Nothing was changed.$R"; gap; exit 0; fi

  P=0
  [ -z "$ASK" ] || offer
  if [ -n "$FRESH" ] || [ $P -gt 0 ]; then title "Setting up"; fi
  put_app
  put_command
  local i=0 n
  while [ $i -lt $P ]; do if [ "${P_ON[$i]}" = 1 ]; then DONE_ANY=1; set_up $i; fi; i=$((i + 1)); done
  if [ -n "$NEEDS" ]; then
    n=""; for i in $NEEDS; do n="$n $(package "$i")"; done
    if [ -n "$PACKAGES" ]; then quiet "$NAME needs a few packages. To install them: $GET$n"; else quiet "$NAME needs WebKitGTK 4.1, bubblewrap and Git. Your Linux has them as packages."; fi
  fi
  [ -z "$BLOCKED" ] || quiet "This system blocks bubblewrap, so Orson can${APOS}t keep agents in their folder yet.$(! has_rule || printf ' To allow it: %s' "$(wrap_rule)")"
  if [ -z "$ASK" ] && [ -n "$MISSING_TOOLS" ]; then quiet "Orson needs Apple${APOS}s Command Line Tools. To install them: xcode-select --install"; fi
  finish
}

main "$@"
