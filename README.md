# Draftline

Draftline is a single-page writing editor built for the Firebase hybrid-AI hackathon. Paste a draft and choose **Summarize** for a one-line summary or **Polish** for a clearer rewrite. Both keep the language of the draft. Each result shows the route, why Draftline chose it, and how many milliseconds it took.

## Run locally

Serve this directory with any static HTTP server. For example, with Python 3 installed, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [Draftline on localhost](http://localhost:8000/). The editor, character counter, mode selector, and history work immediately. The two AI actions become available once Firebase is configured and the draft contains text. There is no build step or package installation.

## Routing rules

| Mode | Draft or device condition | Firebase inference mode | Behavior |
| --- | --- | --- | --- |
| Auto | Fewer than 3,000 characters | `prefer_on_device` | Try Gemini Nano first. Firebase can fall back to the cloud. |
| Auto | 3,000 characters or more | `only_in_cloud` | Send the draft to the cloud model. |
| Private | Nano reports `unavailable` | Blocked | Show the availability error before sending a request. |
| Private | Any other Nano status | `only_on_device` | Request Gemini Nano exclusively. Surface an error if local inference fails. |
| Cloud | Any draft length or Nano status | `only_in_cloud` | Send the draft to the cloud model. |

The **On-device (preferred)** badge records the routing preference for short Auto requests. It can appear when Firebase used its cloud fallback. Choose **Private** when the draft must stay on the device. **On-device** and **Cloud** badges identify the engine in the exclusive modes.

## Configure Firebase

1. Create a project in the [Firebase console](https://console.firebase.google.com/).
2. Open **Firebase AI Logic**, start its setup wizard, and choose **Gemini Developer API**. Complete the wizard to enable the required APIs. Firebase manages the Gemini API key on the backend. [Firebase AI Logic setup](https://firebase.google.com/docs/ai-logic/get-started?platform=web)
3. In **Project settings → General → Your apps**, register a web app. Copy its `apiKey`, `authDomain`, `projectId`, and `appId` into the matching fields of `firebase-config.js`. Use the web app's Firebase API key here.
4. Create a **reCAPTCHA Enterprise** key (Google Cloud console → Security → reCAPTCHA) for the hostname serving Draftline, and put its site key in `firebase-config.js` as `recaptchaSiteKey`. In **App Check → Apps**, register the web app with the **Fraud Defense (reCAPTCHA Enterprise)** provider and enter the same site key. Note: the Firebase console no longer accepts new reCAPTCHA Classic (v3) registrations; Enterprise is the supported path, and `firebase-config.js` uses `ReCaptchaEnterpriseProvider`. [Firebase App Check with reCAPTCHA Enterprise](https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider)
5. Reload Draftline and run **Polish** in Cloud mode to check the connection. App Check enforcement for Firebase AI Logic can be enabled under **App Check → APIs** once tokens are flowing; the shipped project leaves enforcement off so a token hiccup cannot take inference down.

### App Check on localhost

The shipped Enterprise key lists both the serving domain and `localhost`, so local runs use the same configuration.

For local testing against your existing Firebase app, you can use an App Check debug token. In a local-only copy, set `self.FIREBASE_APPCHECK_DEBUG_TOKEN = true` before App Check initializes. Reload, copy the token from the browser console, and register it under **App Check → Apps → Manage debug tokens** for your web app. Reload again. Keep the debug token and debug setting out of deployments. [App Check debug provider](https://firebase.google.com/docs/app-check/web/debug-provider)

## Browser and connection

Gemini Nano requires **Chrome desktop 139+**, compatible hardware, and the browser's Prompt API on localhost or HTTPS. In Chrome versions that require the experimental flag, enable `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` and relaunch. The first on-device request may download the model. Once the SDK and page are loaded and Nano is available, local inference can run offline. [Firebase hybrid setup](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started) · [Chrome Prompt API requirements](https://developer.chrome.com/docs/ai/prompt-api#hardware-requirements)

Cloud mode and Auto's cloud fallback work in modern browsers with an internet connection, including browsers without Nano. Draftline loads Firebase JS SDK 12.6.0 from Google's CDN. Firebase AI Logic handles cloud requests to `gemini-2.5-flash-lite`, and App Check contacts Firebase and reCAPTCHA for attestation.

## History

The browser stores the latest 20 completed results at `draftline-history-v1` in local storage for this origin, newest first. Each entry contains an input excerpt, the output, action, engine, routing reason, elapsed time, and timestamp. This includes results from Private mode. Select an entry to restore its output, or choose **Clear history** to erase the saved entries in this browser.

## Test

Run the routing tests from this directory with Node.js. The tests use only Node's built-in modules.

```sh
node test/routing.test.mjs
```
