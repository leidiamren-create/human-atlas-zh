import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {}

final class AtlasScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        let atlas = AtlasController()
        window.rootViewController = atlas
        self.window = window
        window.makeKeyAndVisible()
        if let item = connectionOptions.shortcutItem { _ = atlas.open(item) }
    }

    func windowScene(_ windowScene: UIWindowScene, performActionFor item: UIApplicationShortcutItem,
                     completionHandler: @escaping (Bool) -> Void) {
        completionHandler((window?.rootViewController as? AtlasController)?.open(item) ?? false)
    }
}

final class AtlasController: UIViewController, WKNavigationDelegate {
    private let web = WKWebView()
    private var pending: Int?
    private var loaded = false
    private let root = Bundle.main.url(forResource: "Web", withExtension: nil)!

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(white: 0.96, alpha: 1)
        web.translatesAutoresizingMaskIntoConstraints = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.navigationDelegate = self
        view.addSubview(web)
        let frame = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            web.leadingAnchor.constraint(equalTo: frame.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: frame.trailingAnchor),
            web.topAnchor.constraint(equalTo: frame.topAnchor),
            web.bottomAnchor.constraint(equalTo: frame.bottomAnchor)
        ])
        loadAtlas()
    }

    private func loadAtlas() {
        loaded = false
        web.loadFileURL(root.appendingPathComponent("index.html"), allowingReadAccessTo: root)
    }

    func open(_ item: UIApplicationShortcutItem) -> Bool {
        guard let index = ["nerves", "sole", "joint", "workout"].firstIndex(of: item.type) else { return false }
        pending = index
        showTopic()
        return true
    }

    private func showTopic() {
        guard loaded, let index = pending else { return }
        pending = nil
        web.evaluateJavaScript("""
        (() => {
            clearInterval(window.openTopic);
            window.studyBack?.();
            let tries = 0;
            window.openTopic = setInterval(() => {
                const btn = document.querySelector('[data-do=mode\(index)]');
                if (btn || ++tries > 300) clearInterval(window.openTopic);
                btn?.click();
            }, 200);
        })()
        """)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if url.isFileURL && url.standardizedFileURL.path.hasPrefix(root.path + "/") {
            decisionHandler(.allow)
            return
        }
        decisionHandler(.cancel)
        if action.navigationType == .linkActivated && url.scheme == "https" {
            UIApplication.shared.open(url)
        }
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        let alert = UIAlertController(title: "图谱显示已中断", message: "重新载入将回到全身视图。", preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "重新载入", style: .default) { [weak self] _ in self?.loadAtlas() })
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        loaded = true
        showTopic()
        #if DEBUG && targetEnvironment(simulator)
        if ProcessInfo.processInfo.arguments.contains("-AtlasCheck") { probe(0) }
        #endif
    }

    #if DEBUG && targetEnvironment(simulator)
    private func probe(_ attempt: Int) {
        let test = """
        (() => {
          document.querySelector('[data-do=mode3]')?.click();
          const button = document.querySelector('[data-do=step2]');
          if (button) {
            button.click();
            return 'OK ' + document.querySelector('#study').innerText;
          }
          return document.body.innerText.slice(0,250);
        })()
        """
        web.evaluateJavaScript(test) { [weak self] result, error in
            let text = result as? String ?? String(describing: error)
            let url = URL.documentsDirectory.appendingPathComponent("atlas-check.txt")
            try? text.write(to: url, atomically: true, encoding: .utf8)
            if !text.hasPrefix("OK ") && attempt < 120 {
                DispatchQueue.main.asyncAfter(deadline: .now() + 1) { self?.probe(attempt + 1) }
            }
        }
    }
    #endif
}
