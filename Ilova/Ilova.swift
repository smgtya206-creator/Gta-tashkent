import UIKit

@main
final class IlovaDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, configurationForConnecting sahna: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let sozlama = UISceneConfiguration(name: "Asosiy", sessionRole: sahna.role)
        sozlama.delegateClass = SahnaDelegate.self
        return sozlama
    }
}

final class SahnaDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let sahna = scene as? UIWindowScene else { return }
        let oyna = UIWindow(windowScene: sahna)
        oyna.rootViewController = OyinEkrani()
        oyna.makeKeyAndVisible()
        window = oyna
    }
}
