#!/usr/bin/env python3
"""
Generate normal (+0%) and slow (-28%) French MP3 audio files using edge-tts,
assemble multi-voice dialogues with FFmpeg silence gaps, measure exact MP3
durations, and write src/data/audioTimings.json.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import os
import random
import re
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "public" / "audio"
TMP_LINES_DIR = ROOT / "scripts" / "extracted" / "tmp_lines"
TIMINGS_PATH = ROOT / "src" / "data" / "audioTimings.json"
VERIFY_SCRIPT = ROOT / "scripts" / "verify_content.mjs"

FFMPEG_BIN = r"C:\Users\Nico\AppData\Local\CapCut\Apps\9.5.0.4050\ffmpeg.exe"

VOICE_MAP = {
    "yvette": "fr-FR-YvetteNeural",
    "yves": "fr-FR-YvesNeural",
    "charline": "fr-BE-CharlineNeural",
    "gerard": "fr-BE-GerardNeural",
    "ariane": "fr-CH-ArianeNeural",
    "fabrice": "fr-CH-FabriceNeural",
}
DEFAULT_VOICE = "yvette"

SPEED_RATES = {
    "normal": "+0%",
    "slow": "-28%",
}
DIALOGUE_GAP_SEC = {
    "normal": 0.35,
    "slow": 0.65,
}

MIN_MP3_BYTES = 1025  # strictly > 1000 bytes / > 1 KB
MAX_CONCURRENCY = 5
MAX_RETRIES = 5

TIME_RE = re.compile(r"time=(\d+):(\d+):(\d+(?:\.\d+)?)")
DURATION_RE = re.compile(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)")


def parse_hms(h: str, m: str, s: str) -> float:
    return int(h) * 3600 + int(m) * 60 + float(s)


def measure_mp3_duration(mp3_path: Path) -> float:
    """Measure exact decoded duration of an MP3 via FFmpeg."""
    proc = subprocess.run(
        [FFMPEG_BIN, "-hide_banner", "-i", str(mp3_path), "-f", "null", "-"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    stderr = proc.stderr or ""
    time_matches = TIME_RE.findall(stderr)
    if time_matches:
        h, m, s = time_matches[-1]
        dur = parse_hms(h, m, s)
        if dur > 0:
            return round(dur, 3)

    dur_matches = DURATION_RE.findall(stderr)
    if dur_matches:
        h, m, s = dur_matches[0]
        dur = parse_hms(h, m, s)
        if dur > 0:
            return round(dur, 3)

    raise RuntimeError(f"Could not measure duration for {mp3_path}: {stderr[-400:]}")


def is_valid_mp3(path: Path) -> bool:
    return path.exists() and path.is_file() and path.stat().st_size >= MIN_MP3_BYTES


def load_jobs() -> dict:
    proc = subprocess.run(
        ["node", str(VERIFY_SCRIPT), "--dump-jobs"],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    if proc.returncode != 0:
        raise RuntimeError(
            f"verify_content.mjs --dump-jobs failed (rc={proc.returncode}):\n{proc.stderr}\n{proc.stdout}"
        )
    return json.loads(proc.stdout)


async def synthesize_one(
    sem: asyncio.Semaphore,
    text: str,
    voice_key: str,
    rate: str,
    out_path: Path,
    stats: dict,
) -> bool:
    """Synthesize a single TTS MP3 if missing/invalid. Returns True if newly generated."""
    if is_valid_mp3(out_path):
        stats["skipped"] += 1
        return False

    voice_name = VOICE_MAP.get(voice_key or DEFAULT_VOICE)
    if not voice_name:
        raise ValueError(f"Unsupported voice key: {voice_key!r}")
    if not text or not text.strip():
        raise ValueError(f"Empty TTS text for {out_path.name}")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = out_path.with_suffix(".mp3.part")

    async with sem:
        last_err: Exception | None = None
        for attempt in range(1, MAX_RETRIES + 1):
            try:
                if tmp_path.exists():
                    tmp_path.unlink()
                comm = edge_tts.Communicate(text.strip(), voice_name, rate=rate)
                await comm.save(str(tmp_path))
                if not is_valid_mp3(tmp_path):
                    size = tmp_path.stat().st_size if tmp_path.exists() else 0
                    raise RuntimeError(
                        f"edge_tts produced undersized file ({size} bytes) for {out_path.name}"
                    )
                os.replace(tmp_path, out_path)
                stats["generated"] += 1
                if stats["generated"] % 100 == 0:
                    print(f"  ... {stats['generated']} new clips generated", flush=True)
                await asyncio.sleep(0.05)
                return True
            except Exception as exc:  # noqa: BLE001
                last_err = exc
                if tmp_path.exists():
                    try:
                        tmp_path.unlink()
                    except OSError:
                        pass
                if attempt < MAX_RETRIES:
                    backoff = (2 ** attempt) + random.uniform(0.2, 1.0)
                    await asyncio.sleep(backoff)

        raise RuntimeError(
            f"Failed TTS for {out_path.name} ({voice_name}, {rate}) after {MAX_RETRIES} attempts: {last_err}"
        )


def build_dialogue_mp3(
    line_paths: list[Path],
    gap_sec: float,
    out_path: Path,
) -> float:
    """Concatenate dialogue line MP3s with silence gaps using FFmpeg filter_complex."""
    if not line_paths:
        raise ValueError(f"No line paths for dialogue {out_path.name}")

    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_out = out_path.with_name(out_path.stem + ".part.mp3")
    if tmp_out.exists():
        tmp_out.unlink()

    cmd = [FFMPEG_BIN, "-hide_banner", "-y"]
    filter_parts: list[str] = []
    concat_inputs: list[str] = []

    input_idx = 0
    for i, lp in enumerate(line_paths):
        cmd.extend(["-i", str(lp)])
        lbl = f"a{i}"
        filter_parts.append(
            f"[{input_idx}:a]aresample=44100,aformat=channel_layouts=stereo[{lbl}]"
        )
        concat_inputs.append(f"[{lbl}]")
        input_idx += 1

        if i < len(line_paths) - 1:
            cmd.extend(
                [
                    "-f",
                    "lavfi",
                    "-t",
                    f"{gap_sec:.3f}",
                    "-i",
                    "anullsrc=r=44100:cl=stereo",
                ]
            )
            g_lbl = f"g{i}"
            concat_inputs.append(f"[{input_idx}:a]")
            input_idx += 1

    n_segments = len(concat_inputs)
    filter_parts.append(f"{''.join(concat_inputs)}concat=n={n_segments}:v=0:a=1[out]")
    filter_graph = ";".join(filter_parts)

    cmd.extend(
        [
            "-filter_complex",
            filter_graph,
            "-map",
            "[out]",
            "-c:a",
            "mp3_mf",
            "-b:a",
            "128k",
            str(tmp_out),
        ]
    )

    proc = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0 or not is_valid_mp3(tmp_out):
        if tmp_out.exists():
            try:
                tmp_out.unlink()
            except OSError:
                pass
        raise RuntimeError(
            f"FFmpeg concat failed for {out_path.name} (rc={proc.returncode}): {proc.stderr[-600:]}"
        )

    os.replace(tmp_out, out_path)
    return measure_mp3_duration(out_path)


async def run_tts_tasks(tasks: list[dict]) -> dict[str, bool]:
    sem = asyncio.Semaphore(MAX_CONCURRENCY)
    stats = {"generated": 0, "skipped": 0}
    results: dict[str, bool] = {}

    async def worker(t: dict) -> None:
        changed = await synthesize_one(
            sem,
            t["text"],
            t["voice"],
            t["rate"],
            t["path"],
            stats,
        )
        results[str(t["path"])] = changed

    raw_results = await asyncio.gather(*(worker(t) for t in tasks), return_exceptions=True)
    failures = [r for r in raw_results if isinstance(r, Exception)]
    print(
        f"TTS synthesis complete: {stats['generated']} generated, {stats['skipped']} skipped (existing)."
    )
    if failures:
        for err in failures[:10]:
            print(f"TTS ERROR: {err}", file=sys.stderr)
        raise RuntimeError(f"{len(failures)} TTS task(s) failed; rerun generate_audio.py to retry.")
    return results


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate audio and timings for FR A1.1")
    parser.add_argument(
        "--remeasure",
        action="store_true",
        help="Re-measure durations even for existing MP3s already in audioTimings.json",
    )
    args = parser.parse_args()

    t0 = time.time()
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TMP_LINES_DIR.mkdir(parents=True, exist_ok=True)

    jobs = load_jobs()
    single_clips: list[dict] = jobs["singleClips"]
    dialogues: list[dict] = jobs["dialogues"]
    print(
        f"Loaded {len(single_clips)} single clip(s) and {len(dialogues)} dialogue(s)."
    )

    existing_timings: dict = {}
    if TIMINGS_PATH.exists():
        try:
            existing_timings = json.loads(TIMINGS_PATH.read_text(encoding="utf-8"))
            if not isinstance(existing_timings, dict):
                existing_timings = {}
        except Exception:  # noqa: BLE001
            existing_timings = {}

    # 1. Queue all single clip TTS + dialogue line TTS tasks
    tts_tasks: list[dict] = []
    for clip in single_clips:
        aid = clip["audioId"]
        voice = clip.get("voice") or DEFAULT_VOICE
        for speed, rate in SPEED_RATES.items():
            tts_tasks.append(
                {
                    "text": clip["text"],
                    "voice": voice,
                    "rate": rate,
                    "path": AUDIO_DIR / f"{aid}_{speed}.mp3",
                }
            )

    for dlg in dialogues:
        aid = dlg["audioId"]
        for line in dlg["lines"]:
            lid = line["id"]
            voice = line.get("voice") or DEFAULT_VOICE
            for speed, rate in SPEED_RATES.items():
                tts_tasks.append(
                    {
                        "text": line["text"],
                        "voice": voice,
                        "rate": rate,
                        "path": TMP_LINES_DIR / f"{aid}_{lid}_{speed}.mp3",
                    }
                )

    changed_map = asyncio.run(run_tts_tasks(tts_tasks))

    # 2. Measure single clip durations (parallel)
    new_timings: dict[str, dict] = {}
    clips_to_measure: list[tuple[str, str, Path]] = []

    for clip in single_clips:
        aid = clip["audioId"]
        norm_p = AUDIO_DIR / f"{aid}_normal.mp3"
        slow_p = AUDIO_DIR / f"{aid}_slow.mp3"
        cached = existing_timings.get(aid)
        need_measure = (
            args.remeasure
            or changed_map.get(str(norm_p), False)
            or changed_map.get(str(slow_p), False)
            or not isinstance(cached, dict)
            or not (
                isinstance(cached.get("normalDuration"), (int, float))
                and cached["normalDuration"] > 0
                and isinstance(cached.get("slowDuration"), (int, float))
                and cached["slowDuration"] > 0
            )
        )
        if not need_measure:
            new_timings[aid] = {
                "normalDuration": cached["normalDuration"],
                "slowDuration": cached["slowDuration"],
            }
        else:
            new_timings[aid] = {}
            clips_to_measure.append((aid, "normalDuration", norm_p))
            clips_to_measure.append((aid, "slowDuration", slow_p))

    if clips_to_measure:
        print(f"Measuring {len(clips_to_measure)} single MP3 file(s) via FFmpeg...")
        with ThreadPoolExecutor(max_workers=8) as pool:
            futures = [
                (aid, key, pool.submit(measure_mp3_duration, path))
                for aid, key, path in clips_to_measure
            ]
            for aid, key, fut in futures:
                new_timings[aid][key] = fut.result()

    # 3. Assemble dialogues and compute exact line timings
    dialogues_built = 0
    for dlg in dialogues:
        aid = dlg["audioId"]
        lines = dlg["lines"]
        norm_out = AUDIO_DIR / f"{aid}_normal.mp3"
        slow_out = AUDIO_DIR / f"{aid}_slow.mp3"

        any_line_changed = any(
            changed_map.get(str(TMP_LINES_DIR / f"{aid}_{line['id']}_{speed}.mp3"), False)
            for line in lines
            for speed in ("normal", "slow")
        )
        cached = existing_timings.get(aid)
        cached_line_ids = (
            [entry.get("lineId") for entry in cached.get("lines", [])]
            if isinstance(cached, dict) and isinstance(cached.get("lines"), list)
            else []
        )
        expected_line_ids = [line["id"] for line in lines]
        cache_valid = (
            not args.remeasure
            and not any_line_changed
            and is_valid_mp3(norm_out)
            and is_valid_mp3(slow_out)
            and isinstance(cached, dict)
            and cached_line_ids == expected_line_ids
            and isinstance(cached.get("normalDuration"), (int, float))
            and cached["normalDuration"] > 0
            and isinstance(cached.get("slowDuration"), (int, float))
            and cached["slowDuration"] > 0
        )
        if cache_valid:
            new_timings[aid] = cached
            continue

        line_durs: dict[str, list[float]] = {"normal": [], "slow": []}
        total_durs: dict[str, float] = {}

        for speed in ("normal", "slow"):
            lpaths = [TMP_LINES_DIR / f"{aid}_{line['id']}_{speed}.mp3" for line in lines]
            with ThreadPoolExecutor(max_workers=6) as pool:
                line_durs[speed] = list(pool.map(measure_mp3_duration, lpaths))

            out_p = norm_out if speed == "normal" else slow_out
            total_durs[speed] = build_dialogue_mp3(
                lpaths, DIALOGUE_GAP_SEC[speed], out_p
            )

        dialogues_built += 1

        # Compute line timestamps
        norm_cursor = 0.0
        slow_cursor = 0.0
        line_entries = []
        for i, line in enumerate(lines):
            nd = line_durs["normal"][i]
            sd = line_durs["slow"][i]
            n_start = round(norm_cursor, 3)
            n_end = round(norm_cursor + nd, 3)
            s_start = round(slow_cursor, 3)
            s_end = round(slow_cursor + sd, 3)
            line_entries.append(
                {
                    "lineId": line["id"],
                    "normalStart": n_start,
                    "normalEnd": n_end,
                    "slowStart": s_start,
                    "slowEnd": s_end,
                }
            )
            norm_cursor += nd + (DIALOGUE_GAP_SEC["normal"] if i < len(lines) - 1 else 0.0)
            slow_cursor += sd + (DIALOGUE_GAP_SEC["slow"] if i < len(lines) - 1 else 0.0)

        new_timings[aid] = {
            "normalDuration": round(max(total_durs["normal"], line_entries[-1]["normalEnd"]), 3),
            "slowDuration": round(max(total_durs["slow"], line_entries[-1]["slowEnd"]), 3),
            "lines": line_entries,
        }

    TIMINGS_PATH.write_text(
        json.dumps(new_timings, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    elapsed = time.time() - t0
    print(
        f"Done in {elapsed:.1f}s: {dialogues_built} dialogue(s) assembled, "
        f"{len(new_timings)} timing entries written to {TIMINGS_PATH.relative_to(ROOT)}."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
