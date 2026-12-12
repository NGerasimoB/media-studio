# Media Studio

[Русский](README.md) · Codex · 2026.12.13

Edit lessons, extract interview clips, caption speech and animate a voice-over.

![Media Studio](assets/workflow.svg)

## Example

> `$media-studio` Cut a vertical clip under 45 seconds from interview.mp4. Keep the question, complete answer and original audio. Add captions.

## Agent installation prompt

> Install only media-studio from https://github.com/NGerasimoB/media-studio into Codex using the default branch. Follow the README mapping and requirements, preserve local edits and exclude .git. Check SKILL.md names and dependencies. Report installed paths and missing tools without running a production task.

## Manual setup

Codex skill files: Windows, macOS and Linux. Runtime requirements depend on the task.

Install FFmpeg and FFprobe on PATH. Timestamp remapping needs Python 3.10+. For animation, copy `assets/remotion` into your project and run `npm install` there with Node.js. Word recognition requires Windows, NVIDIA CUDA and a cached large-v3 model (see [GPU setup](https://github.com/NGerasimoB/Transcribe-Local-Media-NG/blob/main/README.en.md)); otherwise supply timestamps. See [runtime](references/runtime.md) and [audio](references/audio-captions.md).

1. Download the [current branch ZIP](https://github.com/NGerasimoB/media-studio/archive/refs/heads/main.zip) and extract it, or run:

   ```sh
   git clone --depth 1 https://github.com/NGerasimoB/media-studio.git
   ```

2. Copy the contents of each selected source into its destination under `~/.codex/skills/` (Windows: `%USERPROFILE%\.codex\skills\`). Use `CODEX_HOME/skills` if configured. Paths start at the checkout root; `.` means the root without `.git`.

| Source | Folder under skills | Purpose |
|---|---|---|
| `.` | [media-studio](./SKILL.md) | Edit lessons, extract interview clips, caption speech and animate a voice-over. |

## Verify, update and uninstall

- Check `skills/media-studio/SKILL.md`. In a fresh Codex chat select `$media-studio` and ask what inputs it needs without running it. Verify it appears in the picker and describes its inputs.
- Download a fresh copy or run `git pull --ff-only` in a clean clone. Save local edits outside the skills directory and replace only mapped folders.
- Remove only the installed folders from `skills` to uninstall. Start a new chat.

## Changes · 2026.12.13

Added dialogue review, word-level captions and a visual toolkit.

## Credits and licensing

[NGerasimoB](https://github.com/NGerasimoB) · No package-wide license is specified. Third-party components keep their own terms.

[Visual kit](assets/visual-kit/LICENSE-motion.txt) · [Sources](references/sources.md)
