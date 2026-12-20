# 古典吉他采样来源

两套采样均按 [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) 发布。本站仅重新平衡电平、重采样并编码，不混入合成音或其他乐器。

## Meta Nylon Guitar

- 作者：Meta Platforms, Inc.，Creative Audio 团队。
- [原始仓库](https://github.com/facebookincubator/Meta-open-sound) · [录音与分层说明](https://github.com/facebookincubator/Meta-open-sound/tree/514c926efecdb3c7812bf00eedf8e5c8d61dd681/systems/instruments/meta-nylon-guitar) · [CC0 声明](https://github.com/facebookincubator/Meta-open-sound/blob/514c926efecdb3c7812bf00eedf8e5c8d61dd681/LICENSE)
- [v1.0.0 官方 OGG 包](https://github.com/facebookincubator/Meta-open-sound/releases/download/meta-nylon-guitar-v1.0.0/meta-open-sound-meta-nylon-guitar-ogg.zip)，非 WAV 母带。
- 共 116 个弦位。原库只有一层指弹 `Vel01Finger`；`Vel02Pick`、`Vel03Pick` 均是拨片。采用原库推荐的 Finger 模式：保留指弹音色，通过电平控制力度。不存在单独的中力度指弹录音。
- 六弦和一弦覆盖 0–19 品，五至二弦覆盖 0–18 品。中间四弦的第 19 品须播放同弦第 18 品并升高一个半音。清单不把移调结果当作实录。

## FreePats Spanish Classical Guitar

- 作者：roberto@zenvoid.org，2008 年录音，2019-06-18 发布。
- [原始说明与 CC0 声明](http://freepats.zenvoid.org/Guitar/acoustic-guitar.html#SpanishClassicalGuitar) · [官方 SFZ + FLAC 包](https://freepats.zenvoid.org/Guitar/SpanishClassicalGuitar/SpanishClassicalGuitar-SFZ+FLAC-20190618.7z)
- 仅收录 E2–B5 内的 38 个 SFZ 原始中心音，不区分弦。MIDI 42、44、46、49、51、68 没有对应实录，均可按原 SFZ 选择上方一个半音的录音降半音播放。

## 重新生成

在项目根目录运行 `python scripts/build_samples.py`。需要 Python 3.10+、带 libvorbis 和 libmp3lame 的 FFmpeg、支持 7z 的 bsdtar（含 Windows 自带的 tar）或 7-Zip。自动下载 Meta 包还要求 `gh` 在 PATH 中且已登录。无需安装 Python 包。

已下载上述两个官方压缩包时，可离线运行：

```powershell
python scripts/build_samples.py --meta "meta-open-sound-meta-nylon-guitar-ogg.zip" --freepats "SpanishClassicalGuitar-SFZ+FLAC-20190618.7z"
```

脚本校验两份源包的 SHA-256，按音符前 1/3 秒的 RMS 调至约 −20 dBFS，峰值上限为编码前的 0.7，每个音全程使用固定增益，保留自然衰减。输出 24 kHz 单声道 OGG Vorbis（质量 2）和 MP3（VBR 质量 5）。`manifest.json` 的 `file` 相对于该目录，不含扩展名。不同 FFmpeg 或编码器版本的文件字节可能不同。
