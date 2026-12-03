StreamDeck IPTV for iPhone
==========================
A web app you install from Safari. No App Store, no Mac, and it never expires.

1) Put these files online (free, one time) with GitHub Pages:
   - Go to github.com/new, name the repository "streamdeck-iptv", make it Public, click Create.
   - Click "uploading an existing file" and drag in EVERYTHING from this folder
     (index.html, app.js, app.css, m3u.js, sw.js, manifest.webmanifest and the "icons" and "vendor" folders).
   - Click "Commit changes".
   - Open Settings > Pages. Under "Branch" choose "main" and "/ (root)", click Save.
   - After about a minute your app is at:  https://YOUR-GITHUB-NAME.github.io/streamdeck-iptv/

2) On the iPhone, open that link in Safari, tap Share, then "Add to Home Screen".
   The app gets its own icon and opens full screen.

Notes
- Your "Working Hindi" playlist is added on first launch. Add more under Playlists (link, Files app, or paste).
- iPhone can't play raw .ts links, channels that need special headers, or plain http:// streams inside the app.
  Long-press the channel and choose "Open in VLC" (free VLC app from the App Store) for those.
