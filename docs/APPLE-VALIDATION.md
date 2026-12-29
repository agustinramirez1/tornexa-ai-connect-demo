# Apple-device validation checklist

Status: **not yet tested on real iOS or Safari**. Complete this on your own devices after hosting the demo at an HTTPS URL and configuring a site key. Use a test AI account, not a bank/production account.

Record: date, device model, OS, browser/app version, SDK version (0.1.29), URL, commit SHA, expected behavior, actual behavior, screenshots/video and whether an account was connected. Redact any account identifiers or tokens.

| Scenario | How to execute | Expected | Result |
|---|---|---|---|
| Safari iPhone without wallet | Open demo; open chat | Appropriate connection/free-answer state (if available) | Pending |
| Safari iPhone with extension | Enable Wallet following official instructions; approve demo; ask standings | AC Norte 6 points from MCP | Pending |
| TensorPass in-app browser | Open deployed demo from official app; ask upcoming fixtures | Two correct scheduled matches; no keyboard obstruction | Pending |
| Chrome on iPhone | Open demo; choose provider requiring app | Documented route to TensorPass, if supported | Pending |
| Safari macOS | Connect where available; ask results; retry after reload | Understandable connection/answer state | Pending |
| VoiceOver Safari | Navigate league table and chat; send a question; listen to answer | Labels, focus and streamed response are understandable | Pending |
| Orientation / keyboard / text size | Rotate, open keyboard, increase text size | No inaccessible controls; readable standings | Pending |
| External WKWebView | In a neutral test app, load demo URL | Dashboard renders; wallet availability may differ; no assumption that Safari extension works | Pending |

For a WKWebView-only experiment, create a new SwiftUI project in Xcode and use the small harness below with a public HTTPS URL. This is not a replacement for TensorPass's native app or a wallet implementation. Do not inject credentials, create a fake wallet, or weaken ATS.

```swift
import SwiftUI
import WebKit

struct DemoBrowser: UIViewRepresentable {
    let url: URL

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        let webView = WKWebView(frame: .zero, configuration: config)
        webView.load(URLRequest(url: url))
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {}
}
```

Use this view from your ContentView with your deployed URL; this is a loading probe, not a complete browser. Check and record whether the embedded view can connect or offers an external route. The AI Wallet integration is known to differ by browser; consult https://tensorpass.app/docs/phones.

## If you find a bug

Check open and closed issues and PRs in https://github.com/tensorpass/aiconnect before reporting. Reproduce on the latest version. A clear bug report includes steps, exact versions, expected vs actual behavior, evidence, and AI model disclosure. Security vulnerabilities should be reported privately using their security policy, not posted publicly. Do not file speculative or duplicate bugs.

## Interview explanation

- Why read-only tools? They show the product's value without exposing real customer data or enabling unsafe actions.
- Why shared data functions? The table on screen and model-facing data remain consistent.
- Why use the official SDK component? The wallet owns authentication and provider connection; the host implements its own domain and tools.
- What remains to verify? Native Apple-device behavior, wallet/provider sign-in, mobile keyboard, accessibility, and any live provider limits.
