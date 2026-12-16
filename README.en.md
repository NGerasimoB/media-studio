# Media Studio

**Edit lessons, extract interview clips, caption speech and animate a voice-over.**

Codex · 2026.12.17 · [Русский](README.md)

[Features](#features) · [Install](#install) · [Commands](#commands) · [FAQ](#faq)

<a name="features"></a>

## What Media Studio does

```text
$media-studio Cut a vertical clip under 45 seconds from interview.mp4. Keep the question, complete answer and original audio. Add captions.
```

A vertical clip with the complete exchange, original voice and captions.

Optional tools for complex scenes: [Motion Design](https://github.com/NGerasimoB/motion-design) for timing and choreography, Three.js for 3D, and the Remotion plugin for composition code. Media Studio handles editing and export.

## Why use it

Cutting pauses can leave captions behind and put a slide change on the wrong sentence. Media Studio remaps timestamps to the edit and checks speech against the exported frames.

## How it works

1. Specify the source, audience and format.
2. Align clips, audio and captions on one timeline.
3. Review cuts, synchronization and legibility after export.

<a name="install"></a>

## Installation

Paste into Codex:

```text
Install from https://github.com/NGerasimoB/media-studio, branch main:
. → $CODEX_HOME/skills/media-studio
Copy the folders with resources, excluding .git. A dot means the repository root.
CODEX_HOME defaults to ~/.codex. Preserve local edits.
Check dependencies and skill discovery. Report missing components.
Do not run production tasks during setup.
```

<details>
<summary><strong>Requirements and dependencies</strong></summary>

Codex skill files: Windows, macOS and Linux. Runtime requirements depend on the task.

Install FFmpeg and FFprobe on PATH. Timestamp remapping needs Python 3.10+. For animation, copy `assets/remotion` into your project and run `npm install` there with Node.js. Word recognition requires Windows, NVIDIA CUDA and a cached large-v3 model (see [GPU setup](https://github.com/NGerasimoB/Transcribe-Local-Media-NG/blob/main/README.en.md)); otherwise supply timestamps. See [runtime](references/runtime.md) and [audio](references/audio-captions.md).

</details>

<details>
<summary><strong>Manual installation and setup</strong></summary>

1. Download the [current branch ZIP](https://github.com/NGerasimoB/media-studio/archive/refs/heads/main.zip) and extract it, or run:

   ```sh
   git clone --depth 1 https://github.com/NGerasimoB/media-studio.git
   ```

2. Copy the contents of each selected source into its destination under `~/.codex/skills/` (Windows: `%USERPROFILE%\.codex\skills\`). Use `CODEX_HOME/skills` if configured. Paths start at the checkout root; `.` means the root without `.git`.

| Source | Folder under skills | Purpose |
|---|---|---|
| `.` | [media-studio](./SKILL.md) | Edit lessons, extract interview clips, caption speech and animate a voice-over. |

</details>

<details>
<summary><strong>Verification, updates and removal</strong></summary>

- Check `skills/media-studio/SKILL.md`. In a fresh Codex chat select `$media-studio` and ask what inputs it needs without running it. Verify it appears in the picker and describes its inputs.
- Download a fresh copy or run `git pull --ff-only` in a clean clone. Save local edits outside the skills directory and replace only mapped folders.
- Remove only the installed folders from `skills` to uninstall. Start a new chat.

</details>

<a name="commands"></a>

## Commands

| Request | Result |
| :--- | :--- |
| `$media-studio Find three self-contained podcast clips without editing yet` | Time ranges and a reason for each selection |
| `$media-studio Animate voice.wav without changing the voice` | Visual events timed to the spoken words |

<a name="faq"></a>

## FAQ

<details>
<summary><strong>Do simple cuts require Remotion?</strong></summary>

No. FFmpeg and FFprobe cover basic trimming and mixing.

</details>

<details>
<summary><strong>What if a cut clips a word?</strong></summary>

Point to the moment and provide the source. Adjust the boundary and remap the affected timestamps.

</details>

<details>
<summary><strong>Change history</strong></summary>

2026.12.17 · Added guidance on Motion Design, Three.js and Remotion.

2026.12.13 · Added dialogue review, word-level captions and a visual toolkit.

</details>

<details>
<summary><strong>More editing examples</strong></summary>

```text
$media-studio Pick three self-contained 30–60 second clips from podcast.mp4.
Use 9:16 framing, original speech and word-level captions.
```

```text
$media-studio Create a visual sequence for voice.wav using only the supplied facts.
Keep narration timing and synchronize the diagrams with the explanation.
```

```text
$media-studio Edit the full lesson. Remove repeated takes, retain worked examples and check slide changes against speech.
```

```text
$media-studio Correct only the caption at 00:17 in this cut. Preserve audio and all other scenes.
```

</details>

<details>
<summary><strong>Technical documentation</strong></summary>

- [media-studio](./SKILL.md)

[Runtime](references/runtime.md) · [Audio](references/audio-captions.md) · [Visual engines](references/visual-engines.md)

From the checkout root, check cuts and timing with `python -B -m unittest discover -s tests -v`. With matter-js available, run `node --test tests/test_physics.cjs` to check scene repeatability.

</details>

<details>
<summary><strong>License and sources</strong></summary>

No package-wide license is specified. Third-party components keep their own terms.

[Visual kit](assets/visual-kit/LICENSE-motion.txt) · [Sources](references/sources.md)

</details>

---

Package by [NGerasimoB](https://github.com/NGerasimoB) · [More skills](https://github.com/NGerasimoB?tab=repositories)
