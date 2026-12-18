# Flashpoint Toolkit

Offline, installable web app (PWA) for Halo: Flashpoint: fireteam builder, custom unit builder, scenarios and keywords.

Live site: https://d-doot.github.io/flashpoint/

## Updating

The apps are edited in the project's source folders, then the site is rebuilt:

```
python3 tools/build.py /mnt/project-files .
```

The build copies each app into its folder, points fonts and card images at the shared `fonts/` and `cards/` folders, adds the install/offline hooks, and writes `sw.js` with a content hash of every file so installed copies update themselves.
