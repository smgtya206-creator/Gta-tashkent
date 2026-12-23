import Foundation
import WebKit

/// O'yin yutuqlari sahifaning localStorage xotirasida turadi. iOS uni tozalab yuborsa ham yo'qolmasligi uchun
/// nusxasi ilovaning UserDefaults xotirasida saqlanadi va ochilishda qaytariladi. Tarmoqqa hech narsa yuborilmaydi.
@MainActor
final class Xotira: NSObject, WKScriptMessageHandler {
    static let nom = "saqla"
    private let kalit = "oyin.localStorage"
    private let chegara = 400_000

    private var nusxa: [String: String] {
        get { UserDefaults.standard.dictionary(forKey: kalit) as? [String: String] ?? [:] }
        set { UserDefaults.standard.set(newValue, forKey: kalit) }
    }

    func skript() -> String {
        let json = (try? JSONSerialization.data(withJSONObject: nusxa)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
        let xavfsiz = json.replacingOccurrences(of: "\u{2028}", with: "\\u2028").replacingOccurrences(of: "\u{2029}", with: "\\u2029")
        return """
        (() => {
          const nusxa = \(xavfsiz), eski = Storage.prototype.setItem;
          try { for (const k in nusxa) if (localStorage.getItem(k) === null) eski.call(localStorage, k, nusxa[k]) } catch (e) {}
          Storage.prototype.setItem = function (k, v) {
            eski.call(this, k, v);
            if (this === window.localStorage) try { webkit.messageHandlers.\(Self.nom).postMessage([String(k), String(v)]) } catch (e) {}
          };
        })();
        """
    }

    func userContentController(_ boshqaruv: WKUserContentController, didReceive xabar: WKScriptMessage) {
        guard let juft = xabar.body as? [String], juft.count == 2, juft[0].count < 80, juft[1].utf8.count < chegara else { return }
        var yangi = nusxa
        yangi[juft[0]] = juft[1]
        nusxa = yangi
    }
}
