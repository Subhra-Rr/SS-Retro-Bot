"""
Automated unit tests for SS Retro CLI, spell checker, audio analysis, and downloader caching.
"""

from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from cli import _clean_track_title, _parse_selection, print_doctor
from services.downloader import AudioDownloader
from utils.audio_analysis import detect_bpm_and_key
from utils.spell_checker import correct_spelling


def test_parse_selection():
    assert _parse_selection("1", 10) == [1]
    assert _parse_selection("1,3,5", 10) == [1, 3, 5]
    assert _parse_selection("2-4", 10) == [2, 3, 4]
    assert _parse_selection("4-2,1", 10) == [2, 3, 4, 1]
    assert _parse_selection("all", 3) == [1, 2, 3]
    assert _parse_selection("99", 5) == []
    assert _parse_selection("", 5) == []


def test_clean_track_title():
    assert _clean_track_title("Tum Hi Ho (Original Motion Picture Soundtrack)") == "Tum Hi Ho"
    assert _clean_track_title("Kesariya [Official Video]") == "Kesariya"


def test_spell_checker():
    corrected, orig = correct_spelling("Arijt Singh Tum Hi Ho")
    assert corrected == "Arijit Singh Tum Hi Ho"
    assert orig == "Arijt Singh Tum Hi Ho"

    clean_res, clean_orig = correct_spelling("Tum Hi Ho")
    assert clean_res == "Tum Hi Ho"
    assert clean_orig is None


def test_bpm_and_key_detection(tmp_path):
    dummy = tmp_path / "sample.mp3"
    dummy.write_bytes(b"\x00" * 4096)
    bpm, key = detect_bpm_and_key(dummy, 200)
    assert 60 <= bpm <= 200
    assert isinstance(key, str) and len(key) > 0


def test_ffmpeg_cache_and_doctor(capsys):
    _ = AudioDownloader._get_ffmpeg_bin()
    assert AudioDownloader._ffmpeg_checked is True
    print_doctor()
    out = capsys.readouterr().out
    assert "System Diagnostics" in out
