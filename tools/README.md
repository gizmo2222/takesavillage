# Scripts

| Script | Purpose | Example |
|---|---|---|
| `Add-ArchivePhoto.ps1` | Resize a photo to 360px into `archive\` and add its `put` line to the deploy workflow; prints the `<img>` width and height | `.\tools\Add-ArchivePhoto.ps1 -Source "$env:DOWNLOADS\drums.jpg" -Name chanukah` |
| `Test-AddArchivePhoto.ps1` | Test for the above, on a scratch folder | `.\tools\Test-AddArchivePhoto.ps1` |
