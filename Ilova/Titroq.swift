import UIKit
import WebKit

/// Zarba va portlashda telefon yengil titraydi. O'yin 0 dan 1 gacha kuch yuboradi.
@MainActor
final class Titroq: NSObject, WKScriptMessageHandler {
    static let nom = "titroq"
    private let yengil = UIImpactFeedbackGenerator(style: .light)
    private let kuchli = UIImpactFeedbackGenerator(style: .heavy)

    func userContentController(_ boshqaruv: WKUserContentController, didReceive xabar: WKScriptMessage) {
        guard let kuch = (xabar.body as? NSNumber)?.doubleValue, kuch > 0 else { return }
        let k = CGFloat(min(1, max(0.2, kuch)))
        (kuch > 0.55 ? kuchli : yengil).impactOccurred(intensity: k)
    }
}
