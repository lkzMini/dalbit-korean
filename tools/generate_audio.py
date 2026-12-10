#!/usr/bin/env python3
"""Generate the bundled voice library (audio/*.mp3) and audio/manifest.json.

Usage (from the repository root):
    pip install edge-tts
    python tools/generate_audio.py              # create only the missing files
    python tools/generate_audio.py --force      # regenerate everything
    python tools/generate_audio.py --manifest-only   # just rebuild manifest.json

Needs Node (for tools/words.mjs) and an internet connection. The voice is a Microsoft
neural voice accessed through the edge-tts package: check the current terms of use
before publishing the files. Any other source of mp3 files named <id>.mp3 and
<id>-ex.mp3 works too; run with --manifest-only afterwards.
"""
import argparse
import asyncio
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO = ROOT / "audio"


def load_items():
    out = subprocess.run(["node", str(ROOT / "tools" / "words.mjs")], check=True, capture_output=True, text=True, cwd=ROOT)
    return json.loads(out.stdout)


def write_manifest(items):
    words = [i["id"] for i in items if (AUDIO / f"{i['id']}.mp3").exists()]
    examples = [i["id"] for i in items if (AUDIO / f"{i['id']}-ex.mp3").exists()]
    (AUDIO / "manifest.json").write_text(json.dumps({"words": words, "examples": examples}, indent=2) + "\n", encoding="utf-8")
    print(f"manifest: {len(words)} words, {len(examples)} examples")


async def synthesize(items, voice, rate, force):
    import edge_tts

    jobs = []
    for item in items:
        jobs.append((AUDIO / f"{item['id']}.mp3", item["hangul"]))
        if item["example"]:
            jobs.append((AUDIO / f"{item['id']}-ex.mp3", item["example"]))
    for path, text in jobs:
        if path.exists() and not force:
            continue
        await edge_tts.Communicate(text, voice, rate=rate).save(str(path))
        print("created", path.name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--voice", default="ko-KR-SunHiNeural", help="e.g. ko-KR-InJoonNeural for a male voice")
    parser.add_argument("--rate", default="-10%", help="speaking speed; negative is slower")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--manifest-only", action="store_true")
    args = parser.parse_args()
    AUDIO.mkdir(exist_ok=True)
    items = load_items()
    if not args.manifest_only:
        try:
            asyncio.run(synthesize(items, args.voice, args.rate, args.force))
        except ImportError:
            sys.exit("Missing dependency: pip install edge-tts")
    write_manifest(items)


if __name__ == "__main__":
    main()
