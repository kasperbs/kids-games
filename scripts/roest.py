"""Speaks Danish sentences with Røst, the open Danish voice model from the
Alexandra Institute (CoRal project). Run through scripts/make-voice.mjs.

Reads {"clip id": "sentence"} as JSON on stdin and writes <out dir>/<clip id>.wav.

    python scripts/roest.py <out dir> [voice sample .wav]
"""

import json
import re
import sys
from pathlib import Path

import torch
import torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from huggingface_hub import snapshot_download

MODEL = "CoRal-project/roest-v3-chatterbox-500m"
MODEL_FILES = [
    "ve.pt", "t3_mtl23ls_v2.safetensors", "s3gen.pt", "conds.pt",
    "grapheme_mtl_merged_expanded_v1.json", "Cangjie5_TC.json",
]

SEED = 7          # the same seed gives the same recording again
TRIES = 6         # a recording with a strange length is made again
LOUDNESS = 0.09   # every sentence is brought to the same loudness (RMS)
PAUSE = 0.35      # seconds of silence between two sentences in one clip


def trim(wav, rate):
    """Cuts the silence off both ends and leaves a short, soft edge."""
    level = wav.abs()
    loud = (level > 0.02 * level.max()).nonzero()
    if len(loud) == 0:
        return wav
    edge = int(0.06 * rate)
    wav = wav[max(0, loud[0].item() - edge): loud[-1].item() + edge].clone()
    fade = int(0.02 * rate)
    ramp = torch.linspace(0, 1, fade)
    wav[:fade] *= ramp
    wav[-fade:] *= ramp.flip(0)
    return wav


def plausible(seconds, text):
    """Danish runs at roughly 12-16 letters a second. Far outside that, the
    model has skipped words or kept going after the sentence."""
    return 0.035 * len(text) + 0.2 <= seconds <= 0.11 * len(text) + 1.0


def main():
    out = Path(sys.argv[1])
    voice = sys.argv[2] if len(sys.argv) > 2 else None
    clips = json.load(sys.stdin)

    model_dir = snapshot_download(repo_id=MODEL, allow_patterns=MODEL_FILES)
    model = ChatterboxMultilingualTTS.from_local(model_dir, device="cpu")
    rate = model.sr

    def speak(sentence):
        """One sentence, or None when no try gave a recording of a believable length."""
        for attempt in range(TRIES):
            torch.manual_seed(SEED + attempt)
            try:
                wav = model.generate(
                    sentence, language_id="da", audio_prompt_path=voice,
                    temperature=0.6, top_p=0.95, cfg_weight=0.5,
                )
            except (IndexError, RuntimeError):
                continue  # the model sometimes gives no sound at all for a very short line
            wav = trim(wav.squeeze(0).cpu(), rate)
            if plausible(len(wav) / rate, sentence):
                return wav
        return None

    pause = torch.zeros(int(PAUSE * rate))
    failed = []
    for clip_id, text in clips.items():
        # The model is steadier on one sentence at a time, so longer lines are
        # spoken sentence by sentence and joined with a short pause.
        parts = [speak(sentence) for sentence in re.split(r"(?<=[.!?])\s+", text)]
        if any(part is None for part in parts):
            failed.append(clip_id)
            continue
        joined = []
        for part in parts:
            joined += [part * (LOUDNESS / part.pow(2).mean().sqrt()), pause]
        wav = torch.cat(joined[:-1]).clamp(-0.98, 0.98)
        torchaudio.save(str(out / f"{clip_id}.wav"), wav.unsqueeze(0), rate)
        print(f"{clip_id}  {len(wav) / rate:.1f}s  {text}", flush=True)

    # The lines that worked are kept; make-voice.mjs reports the ones that are missing.
    if failed:
        print(f"No usable recording for: {', '.join(failed)}", flush=True)


if __name__ == "__main__":
    main()
