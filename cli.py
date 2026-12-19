"""
SS Retro Bot — Animated Interactive Music CLI Studio.
Integrates RGB-Fade logo shimmer sweep, animated multi-bar spectrum equalizer,
braille spinners, scrolling audio waveform HUD, cassette reel animation,
gradient progress meter, 3x concurrent batch queue, YouTube playlist support,
local duplicate skip, self-update check, dependency setup assistant,
charts, playlists, and Audio FX Studio.
"""

from __future__ import annotations

import argparse
import asyncio
import logging
import math
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import List, Optional

import httpx

# Ensure UTF-8 & ANSI TrueColor support on Windows Command Prompt / PowerShell
if sys.platform == "win32":
    os.system("")
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

from config import BASE_DIR, config
from database import db
from services.audio_effects import EFFECT_PRESETS, audio_effects_engine
from services.audio_validator import audio_validator
from services.downloader import audio_downloader
from services.providers.base import UnifiedTrack
from services.providers.registry import registry
from services.search_engine import search_engine
from utils.audio_analysis import detect_bpm_and_key
from utils.formatting import format_duration, format_file_size
from utils.security import sanitize_filename, sanitize_query
from utils.spell_checker import correct_spelling

CLI_VERSION = "v2.0.0"
CLI_USER_ID = 0
DEFAULT_OUTPUT_DIR = (
    BASE_DIR / "Downloads"
    if (BASE_DIR / "Downloads").exists()
    else Path.home() / "Downloads" / "SSRetroBot"
)

# Session bandwidth telemetry
SESSION_BYTES_SAVED = 0
SESSION_TRACKS_SAVED = 0

# SS Retro Signature RGB-Fade Palette (Mint -> Cyan -> Lilac -> Rose -> Peach -> Coral)
PALETTE = [
    "\033[38;2;181;234;220m",  # Mint
    "\033[38;2;148;226;213m",  # Cyan
    "\033[38;2;217;198;255m",  # Lilac
    "\033[38;2;242;184;214m",  # Rose
    "\033[38;2;255;210;184m",  # Peach
    "\033[38;2;224;122;95m",   # Coral
]
MINT, CYAN, LILAC, ROSE, PEACH, CORAL = PALETTE
MUTED = "\033[38;2;140;138;153m"
WHITE = "\033[38;2;239;237;241m"
BORDER = "\033[38;2;78;82;94m"
BOLD = "\033[1m"
RESET = "\033[0m"
HIDE_CURSOR = "\033[?25l"
SHOW_CURSOR = "\033[?25h"

LOGO_ROWS = [
    "  ███████╗███████╗    ██████╗ ███████╗████████╗██████╗  ██████╗ ",
    "  ██╔════╝██╔════╝    ██╔══██╗██╔════╝╚══██╔══╝██╔══██╗██╔═══██╗",
    "  ███████╗███████╗    ██████╔╝█████╗     ██║   ██████╔╝██║   ██║",
    "  ╚════██║╚════██║    ██╔══██╗██╔══╝     ██║   ██╔══██╗██║   ██║",
    "  ███████║███████║    ██║  ██║███████╗   ██║   ██║  ██║╚██████╔╝",
    "  ╚══════╝╚══════╝    ╚═╝  ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ",
]

EQ_BARS = ["▁", "▂", "▃", "▄", "▅", "▆", "▇", "█"]
SPINNER_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]
REEL_FRAMES = ["◐", "◓", "◑", "◒"]

CHART_PRESETS = [
    ("Bollywood Hot 10", "Bollywood Hits"),
    ("Odia Superhits", "Odia Songs"),
    ("Punjabi Chartbusters", "Punjabi Hits"),
    ("Global Billboard", "Billboard Hot 100"),
    ("90s Golden Retro", "90s Hindi Retro"),
    ("Rock & Indie Legends", "Rock Hits"),
]


def _configure_silent_logging() -> None:
    """Route all background logs to data/bot.log only, keeping CLI output clean."""
    log_path = BASE_DIR / "data" / "bot.log"
    log_path.parent.mkdir(parents=True, exist_ok=True)
    root = logging.getLogger()
    root.handlers.clear()
    root.setLevel(logging.INFO)
    try:
        fh = logging.FileHandler(log_path, encoding="utf-8")
        fh.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s"))
        root.addHandler(fh)
    except Exception:
        root.addHandler(logging.NullHandler())


def _is_interactive_tty() -> bool:
    return sys.stdout.isatty() and not os.environ.get("CI")


def _spectrum_frame(tick: int, width: int = 8) -> str:
    """Generate a live bouncing RGB spectrum equalizer string."""
    out = []
    for i in range(width):
        val = (math.sin(tick * 0.65 + i * 0.85) + 1.0) * 0.5
        idx = min(len(EQ_BARS) - 1, max(0, int(val * len(EQ_BARS))))
        color = PALETTE[(i + tick) % len(PALETTE)]
        out.append(f"{color}{EQ_BARS[idx]}{RESET}")
    return "".join(out)


def _wave_frame(tick: int, width: int = 14) -> str:
    """Generate a scrolling audio waveform string."""
    chars = ["~", "≈", "∿", "〜", "≈", "~"]
    out = []
    for i in range(width):
        ch = chars[(i + tick) % len(chars)]
        color = PALETTE[(i // 2 + tick) % len(PALETTE)]
        out.append(f"{color}{ch}{RESET}")
    return "".join(out)


def _typewriter(text: str, delay: float = 0.008) -> None:
    """Smooth typewriter reveal on interactive TTYs."""
    if not _is_interactive_tty():
        print(text)
        return
    for ch in text:
        sys.stdout.write(ch)
        sys.stdout.flush()
        time.sleep(delay)
    print()


def _render_banner(animate: bool = True) -> None:
    """Render SS Retro's animated 3D pixel-block RGB-Fade logo and cassette HUD."""
    print()
    if animate and _is_interactive_tty():
        sys.stdout.write(HIDE_CURSOR)
        sys.stdout.flush()
        try:
            for i, row in enumerate(LOGO_ROWS):
                print(f"{PALETTE[i]}{row}{RESET}")
                time.sleep(0.045)
            for shift in range(1, 7):
                sys.stdout.write(f"\033[{len(LOGO_ROWS)}A")
                for i, row in enumerate(LOGO_ROWS):
                    color = PALETTE[(i + shift) % len(PALETTE)]
                    sys.stdout.write(f"\r{color}{row}{RESET}\n")
                sys.stdout.flush()
                time.sleep(0.055)
        finally:
            sys.stdout.write(SHOW_CURSOR)
            sys.stdout.flush()
    else:
        for i, row in enumerate(LOGO_ROWS):
            print(f"{PALETTE[i]}{row}{RESET}")

    print()
    print(f"{BORDER}╭──────────────────────────────────────────────────────────────────╮{RESET}")
    print(f"{BORDER}│{RESET}  {MINT}●{RESET} {WHITE}{BOLD}SS RETRO MUSIC STUDIO{RESET} {MUTED}{CLI_VERSION} • Animated High-Fidelity CLI{RESET}   {BORDER}│{RESET}")
    print(f"{BORDER}├──────────────────────────────────────────────────────────────────┤{RESET}")
    print(f"{BORDER}│{RESET}  {MUTED}Providers:{RESET} {MINT}{len(registry.get_configured())} active{RESET} {MUTED}(YouTube, iTunes, Jamendo, Archive, Spotify){RESET} {BORDER}│{RESET}")
    print(f"{BORDER}│{RESET}  {MUTED}Output:   {RESET} {WHITE}{str(DEFAULT_OUTPUT_DIR):<53}{RESET} {BORDER}│{RESET}")
    print(f"{BORDER}╰──────────────────────────────────────────────────────────────────╯{RESET}")
    print()

    if animate and _is_interactive_tty():
        sys.stdout.write(HIDE_CURSOR)
        try:
            for tick in range(10):
                eq = _spectrum_frame(tick, width=10)
                reel = REEL_FRAMES[tick % len(REEL_FRAMES)]
                sys.stdout.write(f"\r  {LILAC}[{reel}══{reel}]{RESET} {eq} {MUTED}Studio audio engine ready{RESET}")
                sys.stdout.flush()
                time.sleep(0.05)
            print()
        finally:
            sys.stdout.write(SHOW_CURSOR)
            sys.stdout.flush()
    else:
        print(f"  {LILAC}[◐══◑]{RESET} {_spectrum_frame(0, width=10)} {MUTED}Studio audio engine ready{RESET}")

    print()
    print(f"  {WHITE}Interactive Commands:{RESET}")
    print(f"  {MINT}1.{RESET} {MUTED}Type any {WHITE}song / artist{MUTED} or paste a {WHITE}YouTube / Playlist URL{MUTED} to download.{RESET}")
    print(f"  {LILAC}2.{RESET} {MUTED}3x Parallel Batch: select multiple tracks like {WHITE}1,3{MUTED}, {WHITE}1-4{MUTED}, or {WHITE}all{MUTED}.{RESET}")
    print(f"  {PEACH}3.{RESET} {MUTED}Studio: {WHITE}charts{MUTED}, {WHITE}artist <name>{MUTED}, {WHITE}playlist{MUTED}, {WHITE}settings{MUTED}, {WHITE}stats{MUTED}, {WHITE}update{MUTED}, {WHITE}setup{MUTED}, {WHITE}doctor{MUTED}, {WHITE}quit{RESET}")
    print()


def _clean_track_title(title: str) -> str:
    cleaned = re.sub(r"\(.*?soundtrack.*?\)", "", title, flags=re.IGNORECASE)
    cleaned = re.sub(r"\(.*?original.*?\)", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\[.*?\]", "", cleaned)
    return cleaned.strip() or title


def _render_progress(percent: int, speed: str, eta: str, tick: int = 0) -> None:
    """Render gradient progress bar + live bouncing RGB spectrum equalizer."""
    width = 22
    filled = min(width, max(0, int(percent * width / 100)))
    bar_parts = []
    for i in range(width):
        if i < filled:
            color = PALETTE[i * len(PALETTE) // width]
            bar_parts.append(f"{color}█{RESET}")
        else:
            bar_parts.append(f"{BORDER}░{RESET}")
    eq = _spectrum_frame(tick, width=6)
    sys.stdout.write(
        f"\r  {eq} {''.join(bar_parts)} {WHITE}{percent:3d}%{RESET} {MUTED}• {speed:<10} • ETA {eta:<5}{RESET}"
    )
    sys.stdout.flush()


async def _run_with_animation(label: str, coro, mode: str = "eq"):
    """Run an async operation with a live animated equalizer, waveform, or cassette reel."""
    done = False
    start = time.time()

    async def animate_loop():
        tick = 0
        if _is_interactive_tty():
            sys.stdout.write(HIDE_CURSOR)
        try:
            while not done:
                elapsed = time.time() - start
                spin = SPINNER_FRAMES[tick % len(SPINNER_FRAMES)]
                if mode == "wave":
                    visual = f"{_wave_frame(tick, 10)} {LILAC}{REEL_FRAMES[tick % len(REEL_FRAMES)]}{RESET}"
                else:
                    visual = f"{MINT}{spin}{RESET} {_spectrum_frame(tick, 7)}"
                sys.stdout.write(f"\r  {visual} {WHITE}{label}{RESET} {MUTED}({elapsed:.1f}s){RESET}   ")
                sys.stdout.flush()
                tick += 1
                await asyncio.sleep(0.085)
        finally:
            if _is_interactive_tty():
                sys.stdout.write(SHOW_CURSOR)
                sys.stdout.flush()

    anim_task = asyncio.create_task(animate_loop())
    try:
        return await coro
    finally:
        done = True
        await anim_task
        sys.stdout.write("\r" + " " * (len(label) + 42) + "\r")
        sys.stdout.flush()


def _parse_selection(raw: str, max_idx: int) -> List[int]:
    cleaned = raw.strip().lower()
    if not cleaned:
        return []
    if cleaned == "all":
        return list(range(1, max_idx + 1))

    selected: List[int] = []
    for part in cleaned.split(","):
        part = part.strip()
        if "-" in part:
            bounds = part.split("-", 1)
            if bounds[0].strip().isdigit() and bounds[1].strip().isdigit():
                a, b = int(bounds[0].strip()), int(bounds[1].strip())
                for n in range(min(a, b), max(a, b) + 1):
                    if 1 <= n <= max_idx and n not in selected:
                        selected.append(n)
        elif part.isdigit():
            n = int(part)
            if 1 <= n <= max_idx and n not in selected:
                selected.append(n)
    return selected


async def _resolve_stream(track: UnifiedTrack) -> UnifiedTrack:
    if track.has_full_audio and track.audio_url:
        return track
    yt_provider = registry.get_provider("YouTube Music")
    if yt_provider:
        cleaned = _clean_track_title(track.title)
        results = await yt_provider.search(f"{cleaned} {track.artist}".strip(), limit=3)
        if not results and cleaned != track.title:
            results = await yt_provider.search(cleaned, limit=3)
        if results:
            matched = results[0]
            track.audio_url = matched.audio_url
            track.has_full_audio = True
            track.allow_redistribution = True
            track.provider_name = "YouTube Music"
            if matched.duration:
                track.duration = matched.duration
    return track


async def download_and_save_track(
    track: UnifiedTrack,
    quality: str = "320",
    output_format: str = "mp3",
    fx_preset: Optional[str] = None,
    output_dir: Path = DEFAULT_OUTPUT_DIR,
    skip_existing: bool = True,
    quiet_progress: bool = False,
    trim_intros: bool = False,
) -> Optional[Path]:
    """Download, validate, optionally apply FX, tag, and save track with cache skip."""
    global SESSION_BYTES_SAVED, SESSION_TRACKS_SAVED

    ext = "mp3" if fx_preset else output_format.lower()
    suffix = f" {EFFECT_PRESETS[fx_preset]['tag_suffix']}" if (fx_preset and fx_preset in EFFECT_PRESETS) else ""
    safe_base = sanitize_filename(f"{track.artist} - {track.title}{suffix}")
    candidate_path = output_dir / f"{safe_base}.{ext}"

    # Local Cache / Smart Duplicate Skip
    if skip_existing and candidate_path.exists() and candidate_path.stat().st_size > 1024:
        size_str = format_file_size(candidate_path.stat().st_size)
        print(f"  {MINT}⚡ Cached:{RESET} {WHITE}{candidate_path.name}{RESET} {MUTED}({size_str} already in Downloads){RESET}")
        return candidate_path

    track = await _resolve_stream(track)
    if not track.has_full_audio or not track.audio_url:
        print(f"  {CORAL}Could not find a playable stream for '{track.title}'.{RESET}")
        return None

    q_label = output_format.upper() if output_format in ("flac", "wav") else f"{quality} kbps MP3"
    if not quiet_progress:
        print(f"\n  {LILAC}▶ Preparing:{RESET} {WHITE}{track.title}{RESET} {MUTED}— {track.artist} ({q_label}){RESET}")

    last_pct = -1
    tick = 0

    def on_progress(pct: int, speed: str, eta: str) -> None:
        nonlocal last_pct, tick
        if quiet_progress:
            return
        if pct != last_pct:
            last_pct = pct
            tick += 1
            _render_progress(pct, speed, eta, tick=tick)

    file_path, dl_err = await audio_downloader.download_track(
        track=track,
        quality=quality,
        output_format=output_format,
        progress_callback=on_progress if not quiet_progress else None,
        enforce_limits=False,
        trim_non_music=trim_intros,
    )
    if not quiet_progress:
        print()

    if not file_path:
        print(f"  {CORAL}Notice:{RESET} {MUTED}{dl_err or 'Download did not complete.'}{RESET}")
        return None

    validation = audio_validator.validate_file(
        file_path,
        enforce_size_limit=True,
        max_bytes_override=2 * 1024 * 1024 * 1024,  # 2 GB local CLI limit
    )
    if not validation.is_valid:
        audio_downloader.cleanup(file_path)
        print(f"  {CORAL}Notice:{RESET} {MUTED}{validation.error_message}{RESET}")
        return None

    final_temp = file_path
    if fx_preset and fx_preset in EFFECT_PRESETS:
        preset = EFFECT_PRESETS[fx_preset]
        if quiet_progress:
            fx_file, fx_err = await audio_effects_engine.apply_effect(file_path, fx_preset, track)
        else:
            fx_file, fx_err = await _run_with_animation(
                f"Rendering Audio FX ({preset['name']})...",
                audio_effects_engine.apply_effect(file_path, fx_preset, track),
                mode="wave",
            )
        audio_downloader.cleanup(file_path)
        if not fx_file:
            print(f"  {CORAL}Notice:{RESET} {MUTED}{fx_err}{RESET}")
            return None
        final_temp = fx_file

    dur = int(round(validation.duration_seconds)) if validation.duration_seconds else (track.duration or 0)
    bpm, musical_key = detect_bpm_and_key(final_temp, dur)

    output_dir.mkdir(parents=True, exist_ok=True)
    dest_path = candidate_path
    if not skip_existing:
        counter = 1
        while dest_path.exists():
            dest_path = output_dir / f"{safe_base} ({counter}).{ext}"
            counter += 1

    shutil.move(str(final_temp), str(dest_path))
    file_bytes = dest_path.stat().st_size
    SESSION_BYTES_SAVED += file_bytes
    SESSION_TRACKS_SAVED += 1

    await db.record_download(CLI_USER_ID, track.to_dict())
    await db.add_recent_track(CLI_USER_ID, track.to_dict())

    size_str = format_file_size(file_bytes)
    if quiet_progress:
        print(f"  {MINT}✓ Saved:{RESET} {WHITE}{dest_path.name}{RESET} {MUTED}({size_str} • ~{bpm} BPM){RESET}")
    else:
        _typewriter(f"  {BORDER}╭─ {MINT}✓ Saved{RESET} {WHITE}{dest_path.name}{RESET}", delay=0.004)
        print(f"  {BORDER}╰─ {LILAC}[◉══◉]{RESET} {MUTED}{dest_path.parent} • {size_str} • {format_duration(dur)} • ~{bpm} BPM • {musical_key}{RESET}")
    return dest_path


def print_doctor() -> None:
    """Print local CLI diagnostics and dependency availability."""
    ffmpeg_path = shutil.which("ffmpeg")
    ffprobe_path = shutil.which("ffprobe")
    ffplay_path = shutil.which("ffplay")
    deno_path = shutil.which("deno")
    ytdlp_path = shutil.which("yt-dlp")
    print(f"\n{BORDER}╭─── System Diagnostics ──────────────────────────────────────────╮{RESET}")
    print(f"  {MUTED}Version:{RESET}     {WHITE}{CLI_VERSION} (Unlimited local CLI mode){RESET}")
    print(f"  {MUTED}Database:{RESET}    {WHITE}{config.database_path}{RESET}")
    print(f"  {MUTED}Output Dir:{RESET}  {WHITE}{DEFAULT_OUTPUT_DIR}{RESET}")
    print(f"  {MUTED}FFmpeg:{RESET}      {MINT if ffmpeg_path else CORAL}{ffmpeg_path or 'MISSING (run: ss-retro --setup)'}{RESET}")
    print(f"  {MUTED}FFprobe:{RESET}     {WHITE}{ffprobe_path or 'Not on PATH (optional)'}{RESET}")
    print(f"  {MUTED}FFplay:{RESET}      {MINT if ffplay_path else MUTED}{ffplay_path or 'Not on PATH (needed for ss-retro play)'}{RESET}")
    print(f"  {MUTED}Deno:{RESET}        {MINT if deno_path else PEACH}{deno_path or 'Missing (optional; run: ss-retro --setup)'}{RESET}")
    print(f"  {MUTED}yt-dlp:{RESET}      {WHITE}{ytdlp_path or 'Using Python yt-dlp package'}{RESET}")
    print(f"  {MUTED}Providers:{RESET}   {MINT}{len(registry.get_configured())} active{RESET}")
    print(f"{BORDER}╰─────────────────────────────────────────────────────────────────╯{RESET}\n")


async def check_for_updates() -> None:
    """Check GitHub Releases for a newer SS Retro CLI version."""
    url = "https://api.github.com/repos/Subhra-Rr/SS-Retro-Bot/releases/latest"
    try:
        async with httpx.AsyncClient(timeout=6.0, follow_redirects=True) as client:
            resp = await client.get(url, headers={"Accept": "application/vnd.github+json"})
            if resp.status_code != 200:
                print(f"  {MUTED}Release check unavailable right now (HTTP {resp.status_code}). Current: {CLI_VERSION}{RESET}")
                return
            data = resp.json()
            latest_tag = str(data.get("tag_name") or "").strip()
            html_url = str(data.get("html_url") or "https://github.com/Subhra-Rr/SS-Retro-Bot/releases")
            if latest_tag and latest_tag != CLI_VERSION:
                print(f"  {PEACH}Update available:{RESET} {WHITE}{latest_tag}{RESET} {MUTED}(current: {CLI_VERSION}){RESET}")
                if sys.platform == "win32":
                    print(f"  {MUTED}Run in cmd/PowerShell: {WHITE}powershell -NoProfile -ExecutionPolicy Bypass -Command \"irm https://raw.githubusercontent.com/Subhra-Rr/SS-Retro-Bot/master/install.ps1 | iex\"{RESET}")
                else:
                    print(f"  {MUTED}Run in terminal: {WHITE}curl -fsSL https://raw.githubusercontent.com/Subhra-Rr/SS-Retro-Bot/master/install.sh | bash{RESET}")
                print(f"  {MUTED}Or download binary: {WHITE}{html_url}{RESET}")
            else:
                print(f"  {MINT}✓ SS Retro CLI is up to date ({CLI_VERSION}).{RESET}")
    except Exception as e:
        print(f"  {MUTED}Could not check updates offline: {e}{RESET}")


def run_dependency_setup(auto_confirm: bool = False) -> None:
    """Assist with installing missing FFmpeg and Deno using the native OS package manager."""
    missing = []
    if not shutil.which("ffmpeg"):
        missing.append("ffmpeg")
    if not shutil.which("deno"):
        missing.append("deno")

    if not missing:
        print(f"  {MINT}✓ FFmpeg and Deno are already installed and ready.{RESET}")
        return

    cmds: List[tuple[str, List[str], str]] = []
    if sys.platform == "win32":
        if "ffmpeg" in missing:
            cmds.append(("FFmpeg", ["winget", "install", "--id", "Gyan.FFmpeg", "-e", "--accept-source-agreements"], "winget install Gyan.FFmpeg"))
        if "deno" in missing:
            cmds.append(("Deno", ["winget", "install", "--id", "DenoLand.Deno", "-e", "--accept-source-agreements"], "winget install DenoLand.Deno"))
    elif sys.platform == "darwin":
        if "ffmpeg" in missing:
            cmds.append(("FFmpeg", ["brew", "install", "ffmpeg"], "brew install ffmpeg"))
        if "deno" in missing:
            cmds.append(("Deno", ["brew", "install", "deno"], "brew install deno"))
    else:
        if "ffmpeg" in missing:
            cmds.append(("FFmpeg", ["sudo", "apt-get", "install", "-y", "ffmpeg"], "sudo apt-get install -y ffmpeg"))
        if "deno" in missing:
            cmds.append(("Deno", ["bash", "-c", "curl -fsSL https://deno.land/install.sh | sh"], "curl -fsSL https://deno.land/install.sh | sh"))

    for label, cmd, hint in cmds:
        print(f"  {PEACH}{label} is missing.{RESET} Command: {WHITE}{hint}{RESET}")
        if not auto_confirm:
            ans = input(f"  {MUTED}Install {label} now? [y/N]:{RESET} ").strip().lower()
            if ans not in ("y", "yes"):
                continue
        try:
            subprocess.run(cmd, check=False)
        except Exception as e:
            print(f"  {CORAL}Could not run {label} installer: {e}{RESET}")


def play_local_track(query: str = "", output_dir: Path = DEFAULT_OUTPUT_DIR) -> None:
    """Play a downloaded audio file in the terminal using ffplay."""
    ffplay_bin = shutil.which("ffplay")
    if not ffplay_bin:
        print(f"  {CORAL}ffplay is required for terminal playback.{RESET} {MUTED}Run: ss-retro --setup{RESET}")
        return
    if not output_dir.exists():
        print(f"  {MUTED}No downloaded tracks found in {output_dir}.{RESET}")
        return

    files = sorted(
        [f for f in output_dir.iterdir() if f.is_file() and f.suffix.lower() in (".mp3", ".flac", ".wav", ".m4a")],
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    if not files:
        print(f"  {MUTED}No audio files found in {output_dir}.{RESET}")
        return

    target: Optional[Path] = None
    q = query.strip().lower()
    if q:
        for f in files:
            if q in f.name.lower():
                target = f
                break
        if not target:
            print(f"  {CORAL}No local track matching '{query}' in {output_dir}.{RESET}")
            return
    else:
        print(f"\n  {WHITE}{BOLD}Downloaded Tracks ({len(files)}):{RESET}")
        for idx, f in enumerate(files[:15], start=1):
            print(f"  {MINT}{idx:2d}.{RESET} {WHITE}{f.name}{RESET} {MUTED}({format_file_size(f.stat().st_size)}){RESET}")
        pick = input(f"  {MUTED}Track number to play (Enter=1):{RESET} ").strip()
        num = int(pick) if pick.isdigit() else 1
        if 1 <= num <= min(15, len(files)):
            target = files[num - 1]
        else:
            return

    print(f"  {MINT}▶ Playing:{RESET} {WHITE}{target.name}{RESET} {MUTED}(Press Ctrl+C to stop){RESET}")
    try:
        subprocess.run([ffplay_bin, "-nodisp", "-autoexit", "-loglevel", "quiet", str(target)], check=False)
    except KeyboardInterrupt:
        print(f"\n  {MUTED}Playback stopped.{RESET}")


async def identify_audio_snippet(
    file_arg: str,
    quality: Optional[str] = None,
    output_format: Optional[str] = None,
    output_dir: Path = DEFAULT_OUTPUT_DIR,
) -> None:
    """Identify a song from an audio/voice snippet using Shazamio."""
    from utils.fingerprint import recognize_audio_file

    snippet_path = Path(file_arg.strip().strip('"').strip("'"))
    if not snippet_path.exists():
        print(f"  {CORAL}File not found:{RESET} {WHITE}{snippet_path}{RESET}")
        return

    matched = await _run_with_animation(
        f"Fingerprinting '{snippet_path.name}'...",
        recognize_audio_file(snippet_path),
        mode="wave",
    )
    if not matched:
        print(f"  {CORAL}Could not identify a song from '{snippet_path.name}'.{RESET}")
        return

    print(f"  {MINT}✓ Identified:{RESET} {WHITE}{matched}{RESET}")
    await run_search_and_prompt(
        matched,
        quality=quality,
        output_format=output_format,
        output_dir=output_dir,
    )


def print_help() -> None:
    print(
        f"\n  {WHITE}{BOLD}SS Retro Studio Commands{RESET}\n"
        f"  {MINT}<song / YouTube / Playlist>{RESET} {MUTED}Search tracks, convert YouTube URL, or inspect playlist{RESET}\n"
        f"  {MINT}charts{RESET}                      {MUTED}Browse trending Bollywood, Odia, Punjabi & Global charts{RESET}\n"
        f"  {MINT}artist <name>{RESET}               {MUTED}Browse artist discography{RESET}\n"
        f"  {MINT}play [song]{RESET}                 {MUTED}Play a downloaded track right inside terminal{RESET}\n"
        f"  {MINT}identify <file>{RESET}             {MUTED}Identify a song from an audio/voice clip{RESET}\n"
        f"  {MINT}playlist{RESET}                    {MUTED}Create, view, or delete personal playlists{RESET}\n"
        f"  {MINT}settings{RESET}                    {MUTED}Set default bitrate/format (320k, 192k, 128k, FLAC, WAV){RESET}\n"
        f"  {MINT}stats{RESET}                       {MUTED}Show download stats & session bandwidth saved{RESET}\n"
        f"  {MINT}update{RESET}                      {MUTED}Check GitHub Releases for newer version{RESET}\n"
        f"  {MINT}setup{RESET}                       {MUTED}Check/install FFmpeg dependency{RESET}\n"
        f"  {MINT}animate{RESET}                     {MUTED}Preview all studio animations{RESET}\n"
        f"  {MINT}doctor{RESET}                      {MUTED}Check FFmpeg, database, and providers{RESET}\n"
        f"  {MINT}quit / exit{RESET}                 {MUTED}Exit SS Retro Studio{RESET}\n"
    )


async def play_animation_showcase() -> None:
    """Preview all integrated CLI animations: shimmer, spectrum EQ, waveform, and progress meter."""
    _render_banner(animate=True)
    await _run_with_animation("Scanning 6 music providers (Spectrum EQ)...", asyncio.sleep(1.0), mode="eq")
    await _run_with_animation("Rendering Audio FX waveform (8D Surround)...", asyncio.sleep(1.0), mode="wave")
    if _is_interactive_tty():
        sys.stdout.write(HIDE_CURSOR)
    try:
        for p in range(0, 101, 10):
            _render_progress(p, f"{3.2 + p * 0.02:.1f} MB/s", f"{max(0, (100 - p) // 25)}s", tick=p // 10)
            await asyncio.sleep(0.05)
        print()
    finally:
        if _is_interactive_tty():
            sys.stdout.write(SHOW_CURSOR)
            sys.stdout.flush()
    _typewriter(f"  {MINT}✓ Animation showcase complete.{RESET}", delay=0.01)


async def _get_cli_defaults() -> tuple[str, str]:
    settings = await db.get_user_settings(CLI_USER_ID)
    q = settings.get("audio_quality", "320")
    if q in ("flac", "wav"):
        return "0", q
    if q in ("64", "128", "192", "320"):
        return q, "mp3"
    return "320", "mp3"


async def handle_settings_interactive() -> None:
    def_q, def_fmt = await _get_cli_defaults()
    current = def_fmt.upper() if def_fmt in ("flac", "wav") else f"{def_q} kbps MP3"
    print(f"\n  {WHITE}{BOLD}Studio Audio Settings{RESET} {MUTED}(Current default: {MINT}{current}{MUTED}){RESET}")
    print(f"  {MINT}1.{RESET} 320 kbps MP3   {MINT}2.{RESET} 192 kbps MP3   {MINT}3.{RESET} 128 kbps MP3   {MINT}4.{RESET} FLAC   {MINT}5.{RESET} WAV")
    choice = input(f"  {MUTED}Choose default (Enter to keep current):{RESET} ").strip()
    mapping = {"1": "320", "2": "192", "3": "128", "4": "flac", "5": "wav"}
    if choice in mapping:
        await db.upsert_user(CLI_USER_ID, "cli_user", "CLI", "User", "en")
        await db.update_user_setting(CLI_USER_ID, "audio_quality", mapping[choice])
        print(f"  {MINT}Default quality updated to {mapping[choice].upper()}.{RESET}")


async def handle_playlist_interactive(raw: str) -> None:
    await db.upsert_user(CLI_USER_ID, "cli_user", "CLI", "User", "en")
    parts = raw.split(maxsplit=2)
    sub = parts[1].lower() if len(parts) > 1 else "list"
    arg = parts[2].strip() if len(parts) > 2 else ""

    if sub == "create" and arg:
        pid = await db.create_playlist(CLI_USER_ID, arg)
        print(f"  {MINT}Playlist '{arg}' created.{RESET}" if pid else f"  {CORAL}Playlist '{arg}' already exists.{RESET}")
        return
    if sub == "delete" and arg:
        ok = await db.delete_playlist(CLI_USER_ID, arg)
        print(f"  {MINT}Deleted '{arg}'.{RESET}" if ok else f"  {CORAL}Playlist '{arg}' not found.{RESET}")
        return
    if sub == "view" and arg:
        pl = await db.get_playlist_by_name(CLI_USER_ID, arg)
        if not pl:
            print(f"  {CORAL}Playlist '{arg}' not found.{RESET}")
            return
        tracks = await db.get_playlist_tracks(pl["id"])
        if not tracks:
            print(f"  {MUTED}Playlist '{arg}' is empty.{RESET}")
            return
        for idx, t in enumerate(tracks, start=1):
            print(f"  {MINT}{idx:2d}.{RESET} {WHITE}{t.get('title', 'Unknown')}{RESET} {MUTED}— {t.get('artist', '')}{RESET}")
        return

    pls = await db.get_playlists(CLI_USER_ID)
    if not pls:
        print(f"  {MUTED}No playlists yet. Create one with: {WHITE}playlist create Roadtrip{RESET}")
    else:
        print(f"\n  {WHITE}{BOLD}Your Playlists:{RESET}")
        for p in pls:
            print(f"  {MINT}•{RESET} {WHITE}{p['name']}{RESET}")
        print(f"  {MUTED}Tip: {WHITE}playlist view <name>{MUTED} or {WHITE}playlist delete <name>{RESET}")


async def _batch_download_tracks(
    tracks: List[UnifiedTrack],
    quality: str,
    output_format: str,
    fx_preset: Optional[str],
    output_dir: Path,
    skip_existing: bool,
    trim_intros: bool = False,
) -> None:
    """Download multiple selected tracks concurrently (3x parallel semaphore)."""
    if len(tracks) == 1:
        await download_and_save_track(
            tracks[0],
            quality=quality,
            output_format=output_format,
            fx_preset=fx_preset,
            output_dir=output_dir,
            skip_existing=skip_existing,
            quiet_progress=False,
            trim_intros=trim_intros,
        )
        return

    sem = asyncio.Semaphore(3)
    print(f"\n  {PEACH}Starting 3x parallel batch download ({len(tracks)} tracks)...{RESET}")

    async def _worker(t: UnifiedTrack):
        async with sem:
            await download_and_save_track(
                t,
                quality=quality,
                output_format=output_format,
                fx_preset=fx_preset,
                output_dir=output_dir,
                skip_existing=skip_existing,
                quiet_progress=True,
                trim_intros=trim_intros,
            )

    await asyncio.gather(*[_worker(t) for t in tracks])
    print(f"  {MINT}✓ Batch download complete ({len(tracks)} tracks processed).{RESET}")


async def run_search_and_prompt(
    query: str,
    quality: Optional[str] = None,
    output_format: Optional[str] = None,
    fx_preset: Optional[str] = None,
    auto_first: bool = False,
    output_dir: Path = DEFAULT_OUTPUT_DIR,
    skip_existing: bool = True,
    trim_intros: bool = False,
) -> Optional[UnifiedTrack]:
    cleaned = sanitize_query(query)
    if not cleaned:
        return None
    if await db.is_term_blocked(cleaned):
        print(f"  {CORAL}Notice:{RESET} {MUTED}This search term is restricted by the blocklist.{RESET}")
        return None

    def_q, def_fmt = await _get_cli_defaults()
    use_q = quality or def_q
    use_fmt = output_format or def_fmt

    yt_provider = registry.get_provider("YouTube Music")

    # 1. YouTube Playlist URL support
    if yt_provider and hasattr(yt_provider, "is_playlist_url") and yt_provider.is_playlist_url(cleaned):
        pl_title, pl_tracks = await _run_with_animation(
            "Inspecting YouTube playlist...",
            yt_provider.get_playlist_tracks(cleaned, limit=25),
            mode="eq",
        )
        if pl_tracks:
            print(f"\n  {LILAC}Playlist:{RESET} {WHITE}{pl_title or 'YouTube Playlist'}{RESET} {MUTED}({len(pl_tracks)} tracks){RESET}")
            for idx, t in enumerate(pl_tracks, start=1):
                print(f"  {MINT}{idx:2d}.{RESET} {WHITE}{t.title}{RESET} {MUTED}— {t.artist} [{format_duration(t.duration)}]{RESET}")
            choice = "all" if auto_first else input(f"\n  {MUTED}Select tracks (e.g. 1-5, all, or Enter to cancel):{RESET} ").strip()
            indices = _parse_selection(choice, len(pl_tracks))
            if not indices:
                return None
            await _batch_download_tracks(
                [pl_tracks[i - 1] for i in indices],
                quality=use_q,
                output_format=use_fmt,
                fx_preset=fx_preset,
                output_dir=output_dir,
                skip_existing=skip_existing,
            )
            return pl_tracks[indices[-1] - 1]

    # 2. Direct YouTube video / shorts / music URL
    if yt_provider and yt_provider.is_youtube_url(cleaned):
        track = await _run_with_animation(
            "Resolving YouTube link...",
            yt_provider.get_track_from_url(cleaned),
            mode="wave",
        )
        if not track:
            vid = yt_provider.extract_video_id(cleaned)
            if vid:
                track = UnifiedTrack(
                    id=f"yt_{vid}",
                    provider_name="YouTube Music",
                    title=f"YouTube Track ({vid})",
                    artist="YouTube",
                    album="YouTube Audio",
                    duration=None,
                    release_date=None,
                    cover_url=f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
                    audio_url=f"https://www.youtube.com/watch?v={vid}",
                    has_full_audio=True,
                    license_type="YouTube Direct Audio",
                    allow_redistribution=True,
                    genre=None,
                    language=None,
                    external_url=f"https://www.youtube.com/watch?v={vid}",
                )
        if track:
            print(f"  {MINT}Matched:{RESET} {WHITE}{track.title}{RESET} {MUTED}— {track.artist}{RESET}")
            chosen_q, chosen_fmt, chosen_fx = use_q, use_fmt, fx_preset
            if not auto_first:
                fmt_in = input(f"  {MUTED}Format [1=320k MP3, 2=192k MP3, 3=128k MP3, 4=FLAC, 5=WAV] (Enter=default):{RESET} ").strip()
                q_map = {"1": ("320", "mp3"), "2": ("192", "mp3"), "3": ("128", "mp3"), "4": ("0", "flac"), "5": ("0", "wav")}
                chosen_q, chosen_fmt = q_map.get(fmt_in, (use_q, use_fmt))
                if not chosen_fx and chosen_fmt == "mp3":
                    fx_ans = input(f"  {MUTED}Audio FX [none / slowed / bass / 8d / nightcore] (Enter=none):{RESET} ").strip().lower()
                    if fx_ans in EFFECT_PRESETS:
                        chosen_fx = fx_ans
            await download_and_save_track(
                track,
                quality=chosen_q,
                output_format=chosen_fmt,
                fx_preset=chosen_fx,
                output_dir=output_dir,
                skip_existing=skip_existing,
            )
            return track

    # 3. Multi-provider text search with spell correction
    corrected, orig = correct_spelling(cleaned)
    effective = corrected if orig else cleaned
    if orig:
        print(f"  {LILAC}Spell-check:{RESET} {MUTED}'{cleaned}' -> '{effective}'{RESET}")

    tracks = await _run_with_animation(
        f"Searching 6 providers for '{effective}'...",
        search_engine.search(effective, user_id=CLI_USER_ID, max_total_results=10),
        mode="eq",
    )
    if not tracks:
        print(f"  {MUTED}No tracks found.{RESET}")
        return None

    if auto_first or len(tracks) == 1:
        await download_and_save_track(
            tracks[0],
            quality=use_q,
            output_format=use_fmt,
            fx_preset=fx_preset,
            output_dir=output_dir,
            skip_existing=skip_existing,
        )
        return tracks[0]

    print(f"\n  {WHITE}Found {len(tracks)} track(s):{RESET}")
    for idx, t in enumerate(tracks, start=1):
        print(f"  {MINT}{idx:2d}.{RESET} {WHITE}{t.title}{RESET} {MUTED}— {t.artist} [{format_duration(t.duration)}] ({t.provider_name}){RESET}")

    choice = input(f"\n  {MUTED}Select track(s) (e.g. 1, 1-3, all, or Enter to cancel):{RESET} ").strip()
    indices = _parse_selection(choice, len(tracks))
    if not indices:
        return None

    fmt_in = input(f"  {MUTED}Format [1=320k MP3, 2=192k MP3, 3=128k MP3, 4=FLAC, 5=WAV] (Enter=default):{RESET} ").strip()
    q_map = {"1": ("320", "mp3"), "2": ("192", "mp3"), "3": ("128", "mp3"), "4": ("0", "flac"), "5": ("0", "wav")}
    chosen_q, chosen_fmt = q_map.get(fmt_in, (use_q, use_fmt))

    fx_in = fx_preset
    if not fx_in and chosen_fmt == "mp3":
        fx_ans = input(f"  {MUTED}Audio FX [none / slowed / bass / 8d / nightcore] (Enter=none):{RESET} ").strip().lower()
        if fx_ans in EFFECT_PRESETS:
            fx_in = fx_ans

    await _batch_download_tracks(
        [tracks[i - 1] for i in indices],
        quality=chosen_q,
        output_format=chosen_fmt,
        fx_preset=fx_in,
        output_dir=output_dir,
        skip_existing=skip_existing,
    )
    return tracks[indices[-1] - 1]


async def interactive_loop(output_dir: Path, skip_existing: bool) -> None:
    _render_banner(animate=True)

    while True:
        try:
            raw = input(f"\n{MINT}ss-retro{LILAC}>{RESET} ").strip()
        except (EOFError, KeyboardInterrupt):
            print(f"\n{MUTED}Exiting SS Retro Studio.{RESET}")
            break

        if not raw:
            continue
        low = raw.lower()
        if low in ("quit", "exit", "q"):
            print(f"{MUTED}Goodbye.{RESET}")
            break
        if low == "help":
            print_help()
            continue
        if low == "animate":
            await play_animation_showcase()
            continue
        if low == "doctor":
            print_doctor()
            continue
        if low == "update":
            await check_for_updates()
            continue
        if low == "setup":
            run_dependency_setup(auto_confirm=False)
            continue
        if low == "play" or low.startswith("play "):
            play_local_track(raw[4:].strip(), output_dir=output_dir)
            continue
        if low.startswith("identify "):
            await identify_audio_snippet(raw[9:].strip(), output_dir=output_dir)
            continue
        if low == "settings":
            await handle_settings_interactive()
            continue
        if low == "charts":
            print(f"\n  {WHITE}{BOLD}Curated Charts:{RESET}")
            for i, (label, _) in enumerate(CHART_PRESETS, start=1):
                print(f"  {MINT}{i}.{RESET} {WHITE}{label}{RESET}")
            pick = input(f"  {MUTED}Choose chart number:{RESET} ").strip()
            if pick.isdigit() and 1 <= int(pick) <= len(CHART_PRESETS):
                await run_search_and_prompt(
                    CHART_PRESETS[int(pick) - 1][1],
                    output_dir=output_dir,
                    skip_existing=skip_existing,
                )
            continue
        if low == "stats":
            st = await db.get_user_download_stats(CLI_USER_ID)
            session_mb = format_file_size(SESSION_BYTES_SAVED) if SESSION_BYTES_SAVED else "0 B"
            print(
                f"\n  {MINT}Stats:{RESET} {WHITE}{st.get('total', 0)} total{RESET} "
                f"{MUTED}• {st.get('this_week', 0)} this week • "
                f"Top artist: {st.get('top_artist') or 'N/A'} • "
                f"Session saved: {SESSION_TRACKS_SAVED} ({session_mb}){RESET}"
            )
            continue
        if low.startswith("playlist"):
            await handle_playlist_interactive(raw)
            continue
        if low.startswith("artist "):
            artist_q = raw[7:].strip()
            await run_search_and_prompt(
                f"{artist_q} songs",
                output_dir=output_dir,
                skip_existing=skip_existing,
            )
            continue

        await run_search_and_prompt(raw, output_dir=output_dir, skip_existing=skip_existing)


async def main_async() -> None:
    parser = argparse.ArgumentParser(description="SS Retro Bot — Animated Interactive CLI Studio")
    parser.add_argument("query", nargs="*", help="Song name, artist, YouTube URL, or Playlist URL")
    parser.add_argument("-q", "--quality", choices=["64", "128", "192", "320"], help="MP3 bitrate kbps")
    parser.add_argument("-f", "--format", dest="fmt", choices=["mp3", "flac", "wav"], help="Output audio format")
    parser.add_argument("--fx", choices=list(EFFECT_PRESETS.keys()), help="Apply Audio FX Studio preset")
    parser.add_argument("--artist", help="Browse and download from an artist discography")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUTPUT_DIR, help="Output directory for downloaded tracks")
    parser.add_argument("--overwrite", action="store_true", help="Re-download even if track already exists locally")
    parser.add_argument("--trim-intros", action="store_true", help="Skip non-music YouTube intros/outros via SponsorBlock")
    parser.add_argument("--play", nargs="?", const="", help="Play a downloaded track in the terminal")
    parser.add_argument("--identify", help="Identify a song from an audio/voice snippet file")
    parser.add_argument("--yes", action="store_true", help="Automatically download the top search result or full playlist")
    parser.add_argument("--doctor", action="store_true", help="Run system and dependency diagnostics")
    parser.add_argument("--update", action="store_true", help="Check GitHub Releases for a newer CLI version")
    parser.add_argument("--setup", action="store_true", help="Check and install missing FFmpeg & Deno dependencies")
    parser.add_argument("--demo", action="store_true", help="Run the animated studio showcase")
    args = parser.parse_args()

    _configure_silent_logging()
    await db.init_db()

    if args.doctor:
        print_doctor()
        return

    if args.update:
        await check_for_updates()
        return

    if args.setup:
        run_dependency_setup(auto_confirm=args.yes)
        return

    if args.play is not None:
        play_local_track(args.play, output_dir=args.out)
        return

    if args.identify:
        await identify_audio_snippet(
            args.identify,
            quality=args.quality,
            output_format=args.fmt,
            output_dir=args.out,
        )
        return

    if args.demo:
        await play_animation_showcase()
        return

    skip_existing = not args.overwrite

    if args.artist:
        await run_search_and_prompt(
            f"{args.artist} songs",
            quality=args.quality,
            output_format=args.fmt,
            fx_preset=args.fx,
            auto_first=args.yes,
            output_dir=args.out,
            skip_existing=skip_existing,
            trim_intros=args.trim_intros,
        )
        return

    if args.query:
        q_str = " ".join(args.query).strip()
        await run_search_and_prompt(
            q_str,
            quality=args.quality,
            output_format=args.fmt,
            fx_preset=args.fx,
            auto_first=args.yes,
            output_dir=args.out,
            skip_existing=skip_existing,
            trim_intros=args.trim_intros,
        )
        return

    await interactive_loop(args.out, skip_existing=skip_existing)


def main() -> None:
    """Synchronous CLI entrypoint for console_scripts (`ss-retro`)."""
    asyncio.run(main_async())


if __name__ == "__main__":
    main()
