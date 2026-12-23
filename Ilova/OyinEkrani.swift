import AVFoundation
import UIKit
import WebKit

/// O'yin sahifasini to'liq ekranda ochadi. Barcha fayllar ilova ichida, internet kerak emas.
final class OyinEkrani: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var veb: WKWebView!
    private let fayllar = IchkiFayllar()
    private let xotira = Xotira()
    private let titroq = Titroq()

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(named: "Tun") ?? .black

        // O'yin ovozi foydalanuvchi tinglayotgan musiqani to'xtatmaydi.
        try? AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default, options: [.mixWithOthers])
        try? AVAudioSession.sharedInstance().setActive(true)

        let sozlama = WKWebViewConfiguration()
        sozlama.setURLSchemeHandler(fayllar, forURLScheme: IchkiFayllar.sxema)
        sozlama.allowsInlineMediaPlayback = true
        sozlama.mediaTypesRequiringUserActionForPlayback = []
        let boshqaruv = WKUserContentController()
        boshqaruv.addUserScript(WKUserScript(source: xotira.skript(), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        boshqaruv.add(ZaifQabul(xotira), name: Xotira.nom)
        boshqaruv.add(ZaifQabul(titroq), name: Titroq.nom)
        sozlama.userContentController = boshqaruv

        veb = WKWebView(frame: view.bounds, configuration: sozlama)
        veb.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        veb.isOpaque = false
        veb.backgroundColor = view.backgroundColor
        veb.scrollView.backgroundColor = view.backgroundColor
        veb.scrollView.isScrollEnabled = false
        veb.scrollView.bounces = false
        veb.scrollView.contentInsetAdjustmentBehavior = .never
        veb.allowsLinkPreview = false
        veb.navigationDelegate = self
        veb.uiDelegate = self
        #if DEBUG
        if #available(iOS 16.4, *) { veb.isInspectable = true }
        #endif
        view.addSubview(veb)
        och()

        let markaz = NotificationCenter.default
        markaz.addObserver(self, selector: #selector(faol), name: UIApplication.didBecomeActiveNotification, object: nil)
        markaz.addObserver(self, selector: #selector(nofaol), name: UIApplication.willResignActiveNotification, object: nil)
    }

    private func och() {
        if let manzil = URL(string: "\(IchkiFayllar.sxema)://oyin/index.html") { veb.load(URLRequest(url: manzil)) }
    }

    @objc private func faol() { UIApplication.shared.isIdleTimerDisabled = true }
    @objc private func nofaol() { UIApplication.shared.isIdleTimerDisabled = false }

    // Xotira yetmay sahifa yopilsa, o'yin o'zi qayta ochiladi; yutuqlar saqlangan bo'ladi.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { och() }

    // Tashqi havolalar (mualliflar, Spotify) o'z ilovasida yoki Safari'da ochiladi.
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let manzil = navigationAction.request.url else { return .cancel }
        let sxema = manzil.scheme?.lowercased() ?? ""
        if sxema == IchkiFayllar.sxema || sxema == "about" || sxema == "blob" { return .allow }
        if sxema == "https" { await UIApplication.shared.open(manzil) }
        return .cancel
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let manzil = navigationAction.request.url, manzil.scheme?.lowercased() == "https" { UIApplication.shared.open(manzil) }
        return nil
    }
}

/// WKUserContentController qabul qiluvchini kuchli ushlab turadi; bu o'ram xotira halqasining oldini oladi.
@MainActor
final class ZaifQabul: NSObject, WKScriptMessageHandler {
    private weak var asl: (NSObject & WKScriptMessageHandler)?
    init(_ asl: NSObject & WKScriptMessageHandler) { self.asl = asl }
    func userContentController(_ boshqaruv: WKUserContentController, didReceive xabar: WKScriptMessage) {
        asl?.userContentController(boshqaruv, didReceive: xabar)
    }
}
