"""Attach local anonymous speech turns to existing Media Studio words, without re-running ASR."""
from __future__ import annotations

import argparse
from dataclasses import replace
import hashlib
import json
import math
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

from transcribe_words import digest, write_new_json


def label_words(words, turns):
    """A label is a candidate, not an identity. Never give a whole ASR sentence one voice."""
    spans = sorted((float(t["start"]), float(t["end"]), str(t["speaker"])) for t in turns)
    if not spans or any(not (0 <= a < b and math.isfinite(b)) or not s for a, b, s in spans):
        raise ValueError("Missing or malformed speech turns")
    first = 0
    previous = -1
    for word in words:
        a, b = float(word["start"]), float(word["end"])
        if not (0 <= a <= b and a >= previous and math.isfinite(b)):
            raise ValueError("Invalid word interval or order")
        previous = a
        while first < len(spans) and spans[first][1] <= a:
            first += 1
        by_speaker = {}
        i = first
        while i < len(spans) and spans[i][0] < b:
            start, end, speaker = spans[i]
            coverage = min(b, end) - max(a, start)
            if coverage > 0:
                by_speaker[speaker] = by_speaker.get(speaker, 0.0) + coverage
            i += 1
        # Do not extend a nearby turn over silence, overlap or an unaligned word.
        if len(by_speaker) == 1 and next(iter(by_speaker.values())) >= (b-a) / 2:
            yield {**word, "speaker": next(iter(by_speaker))}
        else:
            yield {**word, "speaker": None, "review_speaker": True}


def review_regions(turns, words, duration):
    """A short interruption can fall inside a single VAD turn."""
    if len({row["speaker"] for row in turns}) < 2:
        return [{"start": 0, "end": duration, "why": "one_cluster_in_dialogue"}]
    windows = []
    for left, right in zip(turns, turns[1:]):
        if left["speaker"] != right["speaker"]:
            windows.append((max(0, min(left["end"], right["start"]) - 0.65),
                            min(duration, max(left["end"], right["start"]) + 0.65), "turn_change"))
    # Missing words inside a speech interval are a review signal, not permission to fill them in.
    i = 0
    for turn in turns:
        start, end = turn["start"], min(duration, turn["end"])
        while i < len(words) and words[i]["end"] <= start:
            i += 1
        pos = start
        j = i
        while j < len(words) and words[j]["start"] < end:
            word = words[j]
            if word["start"]-pos > 0.8:
                windows.append((pos, word["start"], "speech_gap"))
            pos = max(pos, word["end"])
            j += 1
        if end-pos > 0.8:
            windows.append((pos, end, "speech_gap"))
    return [{"start": round(start, 3), "end": round(end, 3), "why": why}
            for start, end, why in sorted(windows) if end > start]


def local_turns(root, source, transcript):
    from nikita_video.catalog import MediaItem
    from nikita_video.config import ProcessorConfig
    from nikita_video.executor import LocalExecutor, is_nikita_single_speaker_course
    from nikita_video.pipeline import MediaPaths

    config = ProcessorConfig.from_workspace(root)
    if Path(sys.prefix).resolve() != config.whisper_env.resolve():
        raise RuntimeError("Use the video processor's own Python environment")
    if is_nikita_single_speaker_course(source):
        raise ValueError("Course rule would bypass speaker analysis. Verify turns manually.")
    model = config.models_root / "wespeaker" / config.speaker_model_name
    if not all((model / f).is_file() for f in ("avg_model.pt", "config.yaml")):
        raise RuntimeError("No local WeSpeaker model. No downloads; review dialogue manually.")
    # Absolute path selects a local model, not the downloader. No catalog or queue.
    executor = LocalExecutor(replace(config, speaker_model_name=str(model)))
    item = MediaItem("dialogue", transcript["source_sha256"], source, "project", source.name,
                     transcript["duration"], False, True, {})
    with TemporaryDirectory(prefix="dialogue-") as temp:
        path = Path(temp)
        paths = MediaPaths(path, path, path, path / "manifest.json")
        staged = path / "transcript/transcript.json"
        staged.parent.mkdir()
        staged.write_text(json.dumps({"segments": transcript["segments"]}, ensure_ascii=False), encoding="utf-8")
        for stage in ("audio", "diarize"):
            executor.run_stage(stage, item, paths, {"device": "cuda"})
        result = json.loads((path / "speakers/diarization.json").read_text(encoding="utf-8"))
        if result.get("backend") != "wespeaker" or result.get("device") != "cuda:0":
            raise RuntimeError("Expected local GPU diarization")
        return result["turns"]


def enrich(source, words_path, output, root):
    content = words_path.read_bytes()
    words_hash = hashlib.sha256(content).hexdigest()
    doc = json.loads(content.decode("utf-8-sig"))
    before = source.stat()
    if (doc.get("schema") != "media-studio.words.v1" or not doc.get("words")
            or not doc.get("segments") or doc.get("source_sha256") != digest(source)):
        raise ValueError("Provide timed words and segments for exactly this source")
    if any("speaker" in w for w in doc["words"]):
        raise ValueError("Already labelled: use this file directly or supply original words")
    if output.exists():
        cached = json.loads(output.read_text(encoding="utf-8-sig"))
        if (cached.get("words_sha256") == words_hash and cached.get("source_sha256") == doc["source_sha256"]
                and cached.get("diarization", {}).get("turns") and cached.get("words")
                and "review" in cached["diarization"]):
            return "cached"
        raise FileExistsError("Use a new output for changed inputs")
    streams = json.loads(subprocess.check_output(
        ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries",
         "stream=index", "-of", "json", str(source)]))["streams"]
    if len(streams) != 1:
        raise ValueError("Select a single matching audio stream before ASR and diarization")
    turns = local_turns(root, source, doc)
    result = list(label_words(doc["words"], turns))
    review = review_regions(turns, result, doc["duration"])
    windows = iter(review)
    area = next(windows, None)
    for word in result:
        while area and area["end"] <= word["start"]:
            area = next(windows, None)
        if area and word["end"] > area["start"]:
            word["review_speaker"] = True
    after = source.stat()
    if ((before.st_size, before.st_mtime_ns) != (after.st_size, after.st_mtime_ns)
            or digest(words_path) != words_hash or digest(source) != doc["source_sha256"]):
        raise RuntimeError("Source or words changed; output not published")
    doc.update(words=result, words_sha256=words_hash,
               diarization={"backend":"wespeaker", "identity":"unconfirmed", "turns":turns, "review":review})
    write_new_json(output, doc)
    return "written"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("words", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--workspace", type=Path, required=True)
    args = parser.parse_args()
    try:
        status = enrich(args.source.resolve(strict=True), args.words.resolve(strict=True),
                        args.output.resolve(), args.workspace.resolve(strict=True))
        doc = json.loads(args.output.read_text(encoding="utf-8-sig"))
        print(json.dumps({"status": status, "words": len(doc["words"]),
                          "voices": len({s["speaker"] for s in doc["diarization"]["turns"]}),
                          "review_windows": len(doc["diarization"]["review"]),
                          "check": sum(bool(w.get("review_speaker")) for w in doc["words"])}))
    except (KeyError, ImportError, OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as exc:
        parser.exit(1, f"Dialogue not prepared: {exc}\n")
