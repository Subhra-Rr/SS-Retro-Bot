"""
Audio Fingerprinting / Song Recognition Utility (Shazam-powered).
Identifies songs from local audio snippets or Telegram voice notes.
"""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


async def recognize_audio_file(file_path: Path) -> Optional[str]:
    """
    Identify a song from an audio/voice file using Shazamio.
    Returns a clean 'Title Artist' search query if recognized, or None.
    """
    if not file_path.exists() or file_path.stat().st_size == 0:
        return None

    try:
        from shazamio import Shazam
    except ImportError:
        logger.debug("shazamio is not installed; skipping audio fingerprinting.")
        return None

    try:
        shazam = Shazam()
        result = await shazam.recognize(str(file_path))
        track = result.get("track") if isinstance(result, dict) else None
        if not track:
            return None
        title = (track.get("title") or "").strip()
        subtitle = (track.get("subtitle") or "").strip()
        if title and subtitle:
            return f"{title} {subtitle}"
        return title or None
    except Exception as e:
        logger.debug("Audio fingerprinting did not match %s: %s", file_path.name, e)
        return None
