import Foundation
import UniformTypeIdentifiers
import WebKit

/// `web` papkasidagi fayllarni `toshkent://oyin/...` manzili orqali beradi.
/// Oddiy file:// manzilida brauzer fetch va WebGL rasmlarini bloklaydi, shuning uchun shu yo'l kerak.
@MainActor
final class IchkiFayllar: NSObject, WKURLSchemeHandler {
    static let sxema = "toshkent"
    private let ildiz = Bundle.main.bundleURL.appendingPathComponent("web", isDirectory: true).standardizedFileURL
    private let navbat = DispatchQueue(label: "ichki-fayllar", qos: .userInitiated, attributes: .concurrent)
    private var bekor = Set<ObjectIdentifier>() // faqat asosiy oqimda o'zgaradi

    private static let turlar = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8",
                                 "css": "text/css; charset=utf-8", "json": "application/json; charset=utf-8",
                                 "jpg": "image/jpeg", "png": "image/png", "webp": "image/webp", "woff2": "font/woff2"]

    func webView(_ webView: WKWebView, start vazifa: WKURLSchemeTask) {
        let kalit = ObjectIdentifier(vazifa)
        bekor.remove(kalit)
        guard let manzil = vazifa.request.url else { return vazifa.didFailWithError(URLError(.badURL)) }
        let yol = manzil.path.isEmpty || manzil.path == "/" ? "/index.html" : manzil.path
        let fayl = ildiz.appendingPathComponent(String(yol.dropFirst())).standardizedFileURL
        guard fayl.path.hasPrefix(ildiz.path + "/") else { return vazifa.didFailWithError(URLError(.noPermissionsToReadFile)) }
        let tur = Self.turlar[fayl.pathExtension.lowercased()]
            ?? UTType(filenameExtension: fayl.pathExtension)?.preferredMIMEType ?? "application/octet-stream"
        navbat.async { [weak self] in
            let malumot = try? Data(contentsOf: fayl, options: .mappedIfSafe)
            DispatchQueue.main.async {
                guard let self, self.bekor.remove(kalit) == nil else { return }
                let kod = malumot == nil ? 404 : 200
                let bosh = ["Content-Type": tur, "Content-Length": String(malumot?.count ?? 0), "Access-Control-Allow-Origin": "*"]
                guard let javob = HTTPURLResponse(url: manzil, statusCode: kod, httpVersion: "HTTP/1.1", headerFields: bosh) else {
                    return vazifa.didFailWithError(URLError(.badServerResponse))
                }
                vazifa.didReceive(javob)
                if let malumot { vazifa.didReceive(malumot) }
                vazifa.didFinish()
            }
        }
    }

    func webView(_ webView: WKWebView, stop vazifa: WKURLSchemeTask) { bekor.insert(ObjectIdentifier(vazifa)) }
}
