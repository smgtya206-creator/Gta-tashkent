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
        #if DEBUG
        boshqaruv.addUserScript(WKUserScript(source: "window.__X=[];addEventListener('error',e=>__X.push(String(e.message||(e.target&&(e.target.src||e.target.href))||e.type)),true);addEventListener('unhandledrejection',e=>__X.push('rad: '+e.reason))", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        #endif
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
        #if DEBUG
        sinov()
        #endif

        let markaz = NotificationCenter.default
        markaz.addObserver(self, selector: #selector(faol), name: UIApplication.didBecomeActiveNotification, object: nil)
        markaz.addObserver(self, selector: #selector(nofaol), name: UIApplication.willResignActiveNotification, object: nil)
    }

    private func och() {
        if let manzil = URL(string: "\(IchkiFayllar.sxema)://oyin/index.html") { veb.load(URLRequest(url: manzil)) }
    }

    #if DEBUG
    /// Simulyatordagi avtomatik sinov: SINOV muhit o'zgaruvchisi bilan ochilganda o'yin holatini jurnalga yozadi.
    private func sinov() {
        guard ProcessInfo.processInfo.environment["SINOV"] != nil else { return }
        let js = """
        (() => { try {
          const X = window.__X || [], y = document.getElementById('yukt')?.textContent;
          if (!window.__tayyor) {
            const d = document.createElement('canvas').getContext('webgl2'), f = d?.getExtension('WEBGL_debug_renderer_info'); let oddiy = 'yoq';
            if (d) { const h = d.createShader(d.VERTEX_SHADER); d.shaderSource(h, '#version 300 es\\nvoid main(){gl_Position=vec4(0.);}'); d.compileShader(h); oddiy = d.getShaderParameter(h, d.COMPILE_STATUS) + '/' + d.isContextLost() }
            return JSON.stringify({ tayyor: 0, s: Math.round(performance.now() / 1000), y, uzildi: gl.isContextLost(), kod: gl.getError(), karta: d && d.getParameter(f ? f.UNMASKED_RENDERER_WEBGL : d.RENDERER), oddiy, qayta: sessionStorage.getItem('toshkent_gr'), X: X.slice(0, 3) });
          }
          window.__q = (window.__q || 0) + 1;
          if (__q == 1) { document.getElementById('start').click(); return 'boshlash bosildi' }
          if (__q == 3) { const u = UCH.find(v => v.t == 'mh6'), p = joyC(u, u.T.yol[0][0] + 1, u.T.yol[0][2]); kochir(p[0], p[1], 0) }
          if (__q == 8 && engU()) { window.__tez = 1; minish() }
          render(); const b = new Uint8Array(4 * 64), S = []; for (let k = 1; k < 8; k++) { gl.readPixels(0, Math.floor(cv.height * k / 8), 64, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); S.push(b[128]) }
          return JSON.stringify({ q: __q, play, pause, fps: Math.round(fps), tz: +tz.toFixed(2), ekran: [innerWidth, innerHeight, devicePixelRatio], chet: document.getElementById('hud').offsetLeft, rang: S, gl: gl.getError(), mash: GARAJ.filter(n => T[n].m).length, uch: UCH.filter(v => v.T.bor).length, minildi: pl.uch?.t || null, xot: Object.keys(localStorage), X: X.slice(0, 5) });
        } catch (e) { return 'xato ' + e } })()
        """
        var n = 0
        Timer.scheduledTimer(withTimeInterval: 6, repeats: true) { [weak self] _ in
            MainActor.assumeIsolated {
                n += 1
                let k = n
                self?.veb.evaluateJavaScript(js) { javob, xato in
                    let nusxa = (UserDefaults.standard.dictionary(forKey: "oyin.localStorage") ?? [:]).keys.sorted()
                    print("SINOV \(k) \(javob ?? xato?.localizedDescription ?? "bo'sh") nusxa=\(nusxa)")
                    fflush(stdout)
                }
            }
        }
    }
    #endif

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
