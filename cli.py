"""
SS Retro Bot — Interactive Terminal CLI Studio & Direct Downloader.
Clean, error-free TUI with pixel-block ANSI banner, rounded panels,
direct YouTube URL resolution, 6-provider search, live % progress bar,
Audio FX Studio, and cross-platform Windows/Linux/macOS support.
"""

from __future__ import annotations

import argparse
import asyncio
import logging
import os
import re
import shutil
import sys
from pathlib import Path
from typing import Optional

# Ensure UTF-8 output on Windows Command Prompt / PowerShell
if sys.platform == "win32":
    os.system("")  # Enable ANSI VT100 escape sequences on Windows 10/11 cmd.exe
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

CLI_USER_ID = 0
DEFAULT_OUTPUT_DIR = Path.home() / "Downloads" / "SSRetroBot"

# ANSI TrueColor / 256-color palette matching Claude Code aesthetic
CORAL = "\033[38;2;224;122;95m"
MINT = "\033[38;2;181;234;220m"
LILAC = "\033[38;2;217;198;255m"
MUTED = "\033[38;2;140;138;153m"
WHITE = "\033[38;2;239;237;241m"
BORDER = "\033[38;2;92;84;78m"
BOLD = "\033[1m"
RESET = "\033[0m"


def _configure_silent_logging() -> None:
    """Route all background logs to data/bot.log only, keeping CLI output clean and error-free."""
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


def _render_banner() -> None:
    """Render Claude Code-inspired rounded welcome box and pixel-block ASCII logo."""
    print()
    print(f"{BORDER}╭───────────────────────────────────────────────────────────╮{RESET}")
    print(f"{BORDER}│{RESET} {CORAL}*{RESET} {WHITE}Welcome to {BOLD}SS Retro{RESET}{WHITE} music studio!{RESET}                       {BORDER}│{RESET}")
    print(f"{BORDER}╰───────────────────────────────────────────────────────────╯{RESET}")
    print()
    logo = [
        f"  {CORAL}███████╗███████╗    ██████╗ ███████╗████████╗██████╗  ██████╗ {RESET}",
        f"  {CORAL}██╔════╝██╔════╝    ██╔══██╗██╔════╝╚══██╔══╝██╔══██╗██╔═══██╗{RESET}",
        f"  {CORAL}███████╗███████╗    ██████╔╝█████╗     ██║   ██████╔╝██║   ██║{RESET}",
        f"  {CORAL}╚════██║╚════██║    ██╔══██╗██╔══╝     ██║   ██╔══██╗██║   ██║{RESET}",
        f"  {CORAL}███████║███████║    ██║  ██║███████╗   ██║   ██║  ██║╚██████╔╝{RESET}",
        f"  {CORAL}╚══════╝╚══════╝    ╚═╝  ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝ ╚═════╝ {RESET}",
    ]
    for line in logo:
        print(line)
    print()
    print(f"  {MUTED}Output folder: {WHITE}{DEFAULT_OUTPUT_DIR}{RESET}")
    print(f"  {MUTED}Active providers: {MINT}{len(registry.get_configured())} connected{RESET} {MUTED}(YouTube, iTunes, Jamendo, Archive, Spotify, MusicBrainz){RESET}")
    print()
    print(f"{BORDER}╭───────────────────────────────────────────────────────────╮{RESET}")
    print(f"{BORDER}│{RESET} {CORAL}*{RESET} {WHITE}Quick guide for {BOLD}SS Retro CLI{RESET}                            {BORDER}│{RESET}")
    print(f"{BORDER}╰───────────────────────────────────────────────────────────╯{RESET}")
    print()
    print(f"  {WHITE}Studio capabilities:{RESET}")
    print(f"  {MUTED}1. Paste any YouTube / Shorts / Music link for instant 320k MP3, FLAC, or WAV.{RESET}")
    print(f"  {MUTED}2. Type any song or artist name, or run {WHITE}artist <name>{MUTED} for full discography.{RESET}")
    print(f"  {MUTED}3. Commands: {WHITE}stats{MUTED}, {WHITE}playlist{MUTED}, {WHITE}doctor{MUTED}, {WHITE}help{MUTED}, {WHITE}quit{RESET}")
    print()


def _clean_track_title(title: str) -> str:
    cleaned = re.sub(r"\(.*?soundtrack.*?\)", "", title, flags=re.IGNORECASE)
    cleaned = re.sub(r"\(.*?original.*?\)", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\[.*?\]", "", cleaned)
    return cleaned.strip() or title


def _render_progress(percent: int, speed: str, eta: str) -> None:
    filled = min(24, max(0, int(percent * 24 / 100)))
    bar = "█" * filled + "░" * (24 - filled)
    sys.stdout.write(f"\r  {MINT}{bar}{RESET} {WHITE}{percent:3d}%{RESET} {MUTED}• {speed:<10} • ETA {eta:<5}{RESET}")
    sys.stdout.flush()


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
) -> Optional[Path]:
    """Download, validate, optionally apply FX, tag, and save track to output_dir."""
    track = await _resolve_stream(track)
    if not track.has_full_audio or not track.audio_url:
        print(f"  {CORAL}Could not find a playable stream for '{track.title}'.{RESET}")
        return None

    q_label = output_format.upper() if output_format in ("flac", "wav") else f"{quality} kbps MP3"
    print(f"\n  {LILAC}Downloading:{RESET} {WHITE}{track.title}{RESET} {MUTED}— {track.artist} ({q_label}){RESET}")
    last_pct = -1

    def on_progress(pct: int, speed: str, eta: str) -> None:
        nonlocal last_pct
        if pct != last_pct:
            last_pct = pct
            _render_progress(pct, speed, eta)

    file_path, dl_err = await audio_downloader.download_track(
        track=track,
        quality=quality,
        output_format=output_format,
        progress_callback=on_progress,
    )
    print()

    if not file_path:
        print(f"  {CORAL}Notice:{RESET} {MUTED}{dl_err or 'Download did not complete.'}{RESET}")
        return None

    validation = audio_validator.validate_file(file_path)
    if not validation.is_valid:
        audio_downloader.cleanup(file_path)
        print(f"  {CORAL}Notice:{RESET} {MUTED}{validation.error_message}{RESET}")
        return None

    final_temp = file_path
    suffix = ""
    if fx_preset:
        preset = EFFECT_PRESETS.get(fx_preset)
        if preset:
            print(f"  {LILAC}Rendering Audio FX:{RESET} {WHITE}{preset['name']}{RESET}...")
            fx_file, fx_err = await audio_effects_engine.apply_effect(file_path, fx_preset, track)
            audio_downloader.cleanup(file_path)
            if not fx_file:
                print(f"  {CORAL}Notice:{RESET} {MUTED}{fx_err}{RESET}")
                return None
            final_temp = fx_file
            suffix = f" {preset['tag_suffix']}"

    dur = int(round(validation.duration_seconds)) if validation.duration_seconds else (track.duration or 0)
    bpm, musical_key = detect_bpm_and_key(final_temp, dur)

    output_dir.mkdir(parents=True, exist_ok=True)
    ext = "mp3" if fx_preset else output_format.lower()
    safe_base = sanitize_filename(f"{track.artist} - {track.title}{suffix}")
    dest_path = output_dir / f"{safe_base}.{ext}"
    counter = 1
    while dest_path.exists():
        dest_path = output_dir / f"{safe_base} ({counter}).{ext}"
        counter += 1

    shutil.move(str(final_temp), str(dest_path))
    await db.record_download(CLI_USER_ID, track.to_dict())
    await db.add_recent_track(CLI_USER_ID, track.to_dict())

    size_str = format_file_size(dest_path.stat().st_size)
    print(f"  {MINT}Saved:{RESET} {WHITE}{dest_path}{RESET}")
    print(f"  {MUTED}Info:  {size_str} • {format_duration(dur)} • ~{bpm} BPM • {musical_key}{RESET}")
    return dest_path


def print_doctor() -> None:
    """Print local CLI diagnostics and dependency availability."""
    ffmpeg_path = shutil.which("ffmpeg")
    ffprobe_path = shutil.which("ffprobe")
    ytdlp_path = shutil.which("yt-dlp")
    print(f"\n{BORDER}╭─── System Diagnostics ────────────────────────────────────╮{RESET}")
    print(f"  {MUTED}Database:{RESET}    {WHITE}{config.database_path}{RESET}")
    print(f"  {MUTED}Output Dir:{RESET}  {WHITE}{DEFAULT_OUTPUT_DIR}{RESET}")
    print(f"  {MUTED}FFmpeg:{RESET}      {MINT if ffmpeg_path else CORAL}{ffmpeg_path or 'MISSING (required for MP3/FLAC/FX)'}{RESET}")
    print(f"  {MUTED}FFprobe:{RESET}     {WHITE}{ffprobe_path or 'Not on PATH (optional)'}{RESET}")
    print(f"  {MUTED}yt-dlp:{RESET}      {WHITE}{ytdlp_path or 'Using Python yt-dlp package'}{RESET}")
    print(f"  {MUTED}Providers:{RESET}   {MINT}{len(registry.get_configured())} active{RESET}")
    print(f"{BORDER}╰───────────────────────────────────────────────────────────╯{RESET}\n")


def print_help() -> None:
    print(
        f"\n  {WHITE}{BOLD}SS Retro CLI Commands{RESET}\n"
        f"  {MINT}<song or YouTube URL>{RESET}   {MUTED}Search tracks or convert YouTube link directly{RESET}\n"
        f"  {MINT}artist <name>{RESET}           {MUTED}Browse artist discography{RESET}\n"
        f"  {MINT}stats{RESET}                   {MUTED}Show local CLI download statistics{RESET}\n"
        f"  {MINT}playlist{RESET}                {MUTED}List saved playlists{RESET}\n"
        f"  {MINT}doctor{RESET}                  {MUTED}Check FFmpeg, database, and providers{RESET}\n"
        f"  {MINT}help{RESET}                    {MUTED}Show this guide{RESET}\n"
        f"  {MINT}quit / exit{RESET}             {MUTED}Exit SS Retro CLI{RESET}\n"
    )


async def run_search_and_prompt(
    query: str,
    quality: str = "320",
    output_format: str = "mp3",
    fx_preset: Optional[str] = None,
    auto_first: bool = False,
    output_dir: Path = DEFAULT_OUTPUT_DIR,
) -> None:
    cleaned = sanitize_query(query)
    if not cleaned:
        return
    if await db.is_term_blocked(cleaned):
        print(f"  {CORAL}Notice:{RESET} {MUTED}This search term is restricted by the blocklist.{RESET}")
        return

    # Direct YouTube URL check first — avoids falling back to text search on links
    yt_provider = registry.get_provider("YouTube Music")
    if yt_provider and yt_provider.is_youtube_url(cleaned):
        print(f"  {LILAC}Resolving YouTube link...{RESET}")
        track = await yt_provider.get_track_from_url(cleaned)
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
            print(f"  {MINT}Found:{RESET} {WHITE}{track.title}{RESET} {MUTED}— {track.artist}{RESET}")
            chosen_q, chosen_fmt, chosen_fx = quality, output_format, fx_preset
            if not auto_first:
                fmt_in = input(f"  {MUTED}Format [1=320k MP3, 2=192k MP3, 3=128k MP3, 4=FLAC, 5=WAV] (Enter=1):{RESET} ").strip()
                q_map = {"1": ("320", "mp3"), "2": ("192", "mp3"), "3": ("128", "mp3"), "4": ("0", "flac"), "5": ("0", "wav")}
                chosen_q, chosen_fmt = q_map.get(fmt_in, (quality, output_format))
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
            )
            return

    corrected, orig = correct_spelling(cleaned)
    effective = corrected if orig else cleaned
    if orig:
        print(f"  {LILAC}Spell-check:{RESET} {MUTED}'{cleaned}' -> '{effective}'{RESET}")

    print(f"  {MUTED}Searching 6 providers for '{effective}'...{RESET}")
    tracks = await search_engine.search(effective, user_id=CLI_USER_ID, max_total_results=10)
    if not tracks:
        print(f"  {MUTED}No tracks found.{RESET}")
        return

    if auto_first or len(tracks) == 1:
        await download_and_save_track(
            tracks[0],
            quality=quality,
            output_format=output_format,
            fx_preset=fx_preset,
            output_dir=output_dir,
        )
        return

    print(f"\n  {WHITE}Found {len(tracks)} track(s):{RESET}")
    for idx, t in enumerate(tracks, start=1):
        print(f"  {MINT}{idx:2d}.{RESET} {WHITE}{t.title}{RESET} {MUTED}— {t.artist} [{format_duration(t.duration)}] ({t.provider_name}){RESET}")

    choice = input(f"\n  {MUTED}Track number to download (Enter to cancel):{RESET} ").strip()
    if not choice.isdigit():
        return
    num = int(choice)
    if num < 1 or num > len(tracks):
        print(f"  {CORAL}Invalid track number.{RESET}")
        return

    fmt_in = input(f"  {MUTED}Format [1=320k MP3, 2=192k MP3, 3=128k MP3, 4=FLAC, 5=WAV] (Enter=1):{RESET} ").strip()
    q_map = {"1": ("320", "mp3"), "2": ("192", "mp3"), "3": ("128", "mp3"), "4": ("0", "flac"), "5": ("0", "wav")}
    chosen_q, chosen_fmt = q_map.get(fmt_in, (quality, output_format))

    fx_in = fx_preset
    if not fx_in and chosen_fmt == "mp3":
        fx_ans = input(f"  {MUTED}Audio FX [none / slowed / bass / 8d / nightcore] (Enter=none):{RESET} ").strip().lower()
        if fx_ans in EFFECT_PRESETS:
            fx_in = fx_ans

    await download_and_save_track(
        tracks[num - 1],
        quality=chosen_q,
        output_format=chosen_fmt,
        fx_preset=fx_in,
        output_dir=output_dir,
    )


async def interactive_loop(output_dir: Path) -> None:
    _render_banner()

    while True:
        try:
            raw = input(f"\n{CORAL}ss-retro>{RESET} ").strip()
        except (EOFError, KeyboardInterrupt):
            print(f"\n{MUTED}Exiting SS Retro CLI.{RESET}")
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
        if low == "doctor":
            print_doctor()
            continue
        if low == "stats":
            st = await db.get_user_download_stats(CLI_USER_ID)
            print(
                f"\n  {MINT}Stats:{RESET} {WHITE}{st.get('total', 0)} total{RESET} "
                f"{MUTED}• {st.get('this_week', 0)} this week • "
                f"Top artist: {st.get('top_artist') or 'N/A'}{RESET}"
            )
            continue
        if low.startswith("playlist"):
            pls = await db.get_playlists(CLI_USER_ID)
            if not pls:
                print(f"  {MUTED}No playlists saved yet.{RESET}")
            else:
                for p in pls:
                    print(f"  {MINT}•{RESET} {WHITE}{p['name']}{RESET}")
            continue
        if low.startswith("artist "):
            artist_q = raw[7:].strip()
            await run_search_and_prompt(f"{artist_q} songs", output_dir=output_dir)
            continue

        await run_search_and_prompt(raw, output_dir=output_dir)


async def main_async() -> None:
    parser = argparse.ArgumentParser(description="SS Retro Bot — Interactive CLI & Audio Downloader")
    parser.add_argument("query", nargs="*", help="Song name, artist, or YouTube URL to download directly")
    parser.add_argument("-q", "--quality", default="320", choices=["64", "128", "192", "320"], help="MP3 bitrate kbps")
    parser.add_argument("-f", "--format", dest="fmt", default="mp3", choices=["mp3", "flac", "wav"], help="Output audio format")
    parser.add_argument("--fx", choices=list(EFFECT_PRESETS.keys()), help="Apply Audio FX Studio preset")
    parser.add_argument("--artist", help="Browse and download from an artist discography")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUTPUT_DIR, help="Output directory for downloaded tracks")
    parser.add_argument("--yes", action="store_true", help="Automatically download the top search result")
    parser.add_argument("--doctor", action="store_true", help="Run system and dependency diagnostics")
    args = parser.parse_args()

    _configure_silent_logging()
    await db.init_db()

    if args.doctor:
        print_doctor()
        return

    if args.artist:
        await run_search_and_prompt(
            f"{args.artist} songs",
            quality=args.quality,
            output_format=args.fmt,
            fx_preset=args.fx,
            auto_first=args.yes,
            output_dir=args.out,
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
        )
        return

    await interactive_loop(args.out)


def main() -> None:
    """Synchronous CLI entrypoint for console_scripts (`ss-retro`)."""
    asyncio.run(main_async())


if __name__ == "__main__":
    main()
