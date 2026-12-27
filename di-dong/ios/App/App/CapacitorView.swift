import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        GiengViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

class GiengViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(KhoMay())
    }

    // The fight is steered by dragging: a swipe near the bottom edge should not leave the game at once.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }
}

/// The player's progress in their own iCloud, one small text under one key.
@objc(KhoMay)
class KhoMay: CAPPlugin, CAPBridgedPlugin {
    let identifier = "KhoMay"
    let jsName = "KhoMay"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise)
    ]
    private let kho = NSUbiquitousKeyValueStore.default

    override func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(changed), name: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: kho)
        kho.synchronize()
    }

    @objc private func changed() {
        notifyListeners("doi", data: [:])
    }

    @objc func get(_ call: CAPPluginCall) {
        call.resolve([
            "co": FileManager.default.ubiquityIdentityToken != nil,
            "value": kho.string(forKey: "save") ?? ""
        ])
    }

    @objc func set(_ call: CAPPluginCall) {
        guard let value = call.getString("value") else {
            call.reject("Thiếu value")
            return
        }
        kho.set(value, forKey: "save")
        kho.synchronize()
        call.resolve()
    }
}
