# Google account sign-in for Airwave Car

Each viewer uses their own Google account. Airwave's OAuth client ID is an app identifier registered by the app owner, not the viewer's login. The current release does not enable Google account sign-in or subscriptions inside Airwave.

To implement that feature:

1. In https://console.cloud.google.com/ create or select an owner-controlled project and enable YouTube Data API v3.
2. Configure Google Auth Platform branding, audience and consent for external users. Begin with your own test accounts. Request only the read-only YouTube scope needed for subscriptions. Public rollout can require Google review.
3. Create a web OAuth client. For this hosted app the JavaScript origin is https://helping-droid.github.io (no /airwave-car path). A suitable callback/phone authorization flow must then be implemented and tested for the Tesla browser. The exact redirect URI depends on that implementation.
4. Provide the OAuth client ID for integration. Public Data API requests may also need a referrer-restricted API key. Do not put a client secret, refresh token or account password in GitHub Pages JavaScript.
5. Each user authorizes Airwave on Google's own sign-in page. Account/subscription data can be fetched with their consent; tokens must not be written into the existing publicly addressable pairing-code relay.

The supported playback work in this release uses the official YouTube IFrame API: https://developers.google.com/youtube/iframe_api_reference . An OAuth access token does not authenticate the embedded player as that user, bypass embed restrictions, or guarantee ad-free playback.

Google's YouTube Data API does not provide access to watch history or Watch Later. Local Airwave viewing-session memory can be offered separately but must not be described as synced Google watch history. See https://developers.google.com/youtube/v3/revision_history .

GigaPlay uses its own server endpoints. Their browser bundle is not a substitute for registering Airwave or implementing its own authorization backend. No GigaPlay code has been copied into this release.
