"""Build the CC0 guitar banks. See public/samples/SOURCES.md for provenance."""

import argparse
import hashlib
import json
import math
import re
import shutil
import subprocess
import tempfile
import urllib.request
import zipfile
from array import array
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path


OUTPUT = Path(__file__).resolve().parents[1] / "public" / "samples"
META_ASSET = "repos/facebookincubator/Meta-open-sound/releases/assets/623075244"
META_SHA256 = "2ff8f6296cfdb1a98f67116c5091a4f9f01c0c46ac538dd1c5756acc8b76889b"
FREEPATS_NAME = "SpanishClassicalGuitar-SFZ+FLAC-20190618"
FREEPATS_URL = f"https://freepats.zenvoid.org/Guitar/SpanishClassicalGuitar/{FREEPATS_NAME}.7z"
FREEPATS_SHA256 = "903916921a21662d2237ade7f0e98e55de93cb7b86da219e4e10f4ad385b8f5e"
STRINGS = {
    6: ("LowE", 40), 5: ("A", 45), 4: ("D", 50),
    3: ("G", 55), 2: ("B", 59), 1: ("HighE", 64),
}
NOTES = "C Cs D Ds E F Fs G Gs A As B".split()
RATE = 24000
FFMPEG = ["ffmpeg", "-nostdin", "-v", "error", "-xerror"]


def verify(path, expected):
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f"Unexpected SHA-256 for {path}; check the source version.")


def meta_samples(archive):
    with zipfile.ZipFile(archive) as bank:
        files = {Path(name).name: name for name in bank.namelist()}
        for string, (zone, base) in STRINGS.items():
            # The inner four strings end at fret 18 in the original release.
            for fret in range(20 if string in (6, 1) else 19):
                midi = base + fret
                note = f"{NOTES[midi % 12]}{midi // 12 - 1}"
                name = f"INSGuitarNylon_String{zone}_Vel01Finger_{note}_01.ogg"
                entry = {"string": string, "midi": midi, "file": f"meta/{string}-{midi}"}
                yield entry, bank.read(files[name])


def freepats_samples(archive, work):
    # Windows tar (libarchive) supports 7z; GNU tar users can use 7-Zip.
    seven_zip = shutil.which("7z") or shutil.which("7zz")
    if seven_zip:
        subprocess.run([seven_zip, "x", archive, f"-o{work}"], check=True)
    else:
        subprocess.run([shutil.which("bsdtar") or "tar", "-xf", archive, "-C", work], check=True)
    root = work / FREEPATS_NAME
    sfz = (root / "SpanishClassicalGuitar-20190618.sfz").read_text(encoding="utf-8")
    for region in sfz.split("<region>")[1:]:
        fields = dict(re.findall(r"(\w+)=(\S+)", region))
        # lokey and hikey are playback ranges, not the pitch of the recording.
        midi = int(fields.get("pitch_keycenter") or fields["key"])
        if 40 <= midi <= 83:
            yield {"midi": midi, "file": f"freepats/{midi}"}, (root / fields["sample"]).read_bytes()


def encode(source, base):
    pcm = subprocess.check_output(
        [*FFMPEG, "-i", "pipe:0", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
        input=source,
    )
    samples = array("f", pcm)
    attack = samples[: RATE // 3]
    rms = math.sqrt(sum(v * v for v in attack) / len(attack))
    # One static gain per note: balance both instruments without compressing decay.
    gain = min(0.1 / rms, 0.7 / max(map(abs, samples)))
    common = ["-af", f"volume={gain:.8f}", "-map_metadata", "-1", "-fflags", "+bitexact"]
    subprocess.run([
        *FFMPEG, "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "pipe:0",
        *common, "-c:a", "libvorbis", "-q:a", "2", base.with_suffix(".ogg"),
        *common, "-c:a", "libmp3lame", "-q:a", "5", base.with_suffix(".mp3"),
    ], input=pcm, check=True)


def build(args, work):
    meta = args.meta or work / "meta.zip"
    freepats = args.freepats or work / "freepats.7z"
    if not args.meta:
        with meta.open("wb") as output:
            subprocess.run(
                ["gh", "api", "-H", "Accept: application/octet-stream", META_ASSET],
                stdout=output, check=True,
            )
    verify(meta, META_SHA256)
    if not args.freepats:
        urllib.request.urlretrieve(FREEPATS_URL, freepats)
    verify(freepats, FREEPATS_SHA256)

    def convert(item):
        entry, source = item
        encode(source, work / entry["file"])
        return entry

    manifest = {}
    sources = {"meta": meta_samples(meta), "freepats": freepats_samples(freepats, work)}
    with ThreadPoolExecutor(max_workers=4) as pool:
        for bank, recordings in sources.items():
            (work / bank).mkdir()
            manifest[bank] = list(pool.map(convert, recordings))
            print(f"{bank}: {len(manifest[bank])} recordings")

    # Publish only after both archives have been verified and fully converted.
    for bank in manifest:
        shutil.copytree(work / bank, OUTPUT / bank, dirs_exist_ok=True)
    (OUTPUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--meta", type=Path, help="local Meta Nylon Guitar OGG ZIP")
    parser.add_argument("--freepats", type=Path, help="local FreePats SFZ+FLAC 7z")
    with tempfile.TemporaryDirectory(prefix="nylon-guitar-") as temp:
        build(parser.parse_args(), Path(temp))
