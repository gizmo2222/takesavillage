# Scripts

| Script | Purpose | Example |
|---|---|---|
| `Add-ArchivePhoto.ps1` | Resize a photo to 360px into `archive\` and add its `put` line to the deploy workflow; prints the `<img>` width and height | `.\tools\Add-ArchivePhoto.ps1 -Source "$env:DOWNLOADS\drums.jpg" -Name chanukah` |
| `Test-AddArchivePhoto.ps1` | Test for the above, on a scratch folder | `.\tools\Test-AddArchivePhoto.ps1` |
| `Add-ArchiveVideo.ps1` | Encode a clip to a small web MP4 (max 540 wide, sound kept) plus a poster JPEG in `archive\` and add put lines for both | `.\tools\Add-ArchiveVideo.ps1 -Source "$env:DOWNLOADS\circle.mp4" -Name inclusion-circle -PosterAt 2` |
| `Test-AddArchiveVideo.ps1` | Test for the above, on a scratch folder (needs ffmpeg) | `.\tools\Test-AddArchiveVideo.ps1` |
