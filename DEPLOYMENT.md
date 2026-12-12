# ApaarTV 15.14 / Airwave Car browser update

This release adds an independent YouTube IFrame API controller. No GigaPlay implementation code is included. Public GigaPlay client inspection showed calls to its own authentication and YouTube endpoints, which are not reproduced here.

YouTube: play/pause, ±30-second seeking for non-live videos, playlist previous/next, volume, fullscreen, an Open YouTube link, and explicit resume from this browser tab's saved YouTube session. The session stores the last video's position and a playlist index; it is not Google account watch history. Owner-blocked embedding and browser autoplay restrictions remain. YouTube's native controls and branding remain visible. Returning to the page does not override a pause or vehicle restriction. Browsing/search remain on the existing phone-backed catalogue.

Phone background connection: uses a connectedDevice foreground service, a persistent notification, existing CPU/Wi-Fi locks, and preserved Browser Streamer enablement/pairing during unexpected service destruction. The service restores the saved pairing when restarted. Disconnect/Turn off still clears it. A background battery-settings shortcut is available on the Browser Streamer screen. The phone must keep internet/hotspot enabled. Android force-stop, manufacturer battery restrictions, lost internet and OS process policies can still disconnect it. No physical locked-screen duration test was possible.

## Install

1. Install the signed ApaarTV-v15.14.apk over v15.13.
2. For the hosted Airwave Car site, replace the files from the browser-update ZIP in the GitHub Pages publishing folder, including the new youtube-player.js. Reload the page after publication. This package has not been deployed to GitHub.
3. Connect Browser Streamer using the page's pairing code, leave its ongoing notification enabled, then test with the phone locked. Use Background battery settings if Android restricts the app.
4. For an ordinary page reload, select Resume last YouTube video. Resume stays in the same browser tab/session and requires a user action.

Google sign-in/subscriptions remain unimplemented pending owner-controlled Google Cloud app registration. See GOOGLE-SIGNIN-SETUP.md. No Google account password should be entered into Airwave. No Google watch-history access or exact GigaPlay parity is claimed.

No hosted files, live Drive APK or remote update JSON were changed. The included update descriptor is prepared for manual replacement of the existing Drive APK before publishing the JSON.
