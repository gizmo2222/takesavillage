# Scripts

| Script | Purpose | Example |
|---|---|---|
| `Add-ArchivePhoto.ps1` | Resize a photo to 360px into `archive\` and add its `put` line to the deploy workflow; prints the `<img>` width and height | `.\tools\Add-ArchivePhoto.ps1 -Source "$env:DOWNLOADS\drums.jpg" -Name chanukah` |
| `Test-AddArchivePhoto.ps1` | Test for the above, on a scratch folder | `.\tools\Test-AddArchivePhoto.ps1` |
| `Add-ArchiveVideo.ps1` | Encode a clip to a small web MP4 (max 540 wide, sound kept) plus a poster JPEG in `archive\` and add put lines for both | `.\tools\Add-ArchiveVideo.ps1 -Source "$env:DOWNLOADS\circle.mp4" -Name inclusion-circle -PosterAt 2` |
| `Test-AddArchiveVideo.ps1` | Test for the above, on a scratch folder (needs ffmpeg) | `.\tools\Test-AddArchiveVideo.ps1` |
| `Build-SiteImages.ps1` | Render the social share picture `og-image.jpg` (from `tools\share\og-card.html`) and the icon set (`favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, from `favicon.svg`) with headless Chrome and Pillow | `.\tools\Build-SiteImages.ps1` |
| `Test-BuildSiteImages.ps1` | Test for the above, on a scratch folder (needs Chrome or Edge, Pillow, internet) | `.\tools\Test-BuildSiteImages.ps1` |
| `Update-Fonts.ps1` | Download the Latin subset of the site's Google fonts into `fonts\`, write their `@font-face` block at the top of `site.css` and add put lines | `.\tools\Update-Fonts.ps1 -WhatIf` |
| `Test-UpdateFonts.ps1` | Test for the above, on a scratch folder (needs internet) | `.\tools\Test-UpdateFonts.ps1` |
| `..\docs\check-pages.js` | Browser snippet, not PowerShell: runs `docs\measure-contrast.js` on home, `/constellations/` and `missing.html` at 1280x900 and 390x844 in hidden iframes; one line per page with `ok` | Paste into a page of the local preview (`site` in `.claude\launch.json`) |
| `Test-LiveSite.ps1` | Reads only: downloads every file the deploy workflow uploads and compares it with git (`origin/master` unless `-Ref` says otherwise); exits 1 if any differs | `.\tools\Test-LiveSite.ps1 -Quiet` |
