import SwiftUI
import WebKit
import UIKit
import UniformTypeIdentifiers
import PhotosUI

// MARK: – WebView (UIViewRepresentable)

struct WebView: UIViewRepresentable {

    func makeCoordinator() -> Coordinator {
        Coordinator()
    }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.scrollView.bounces = false

        // Assign the coordinator as UIDelegate so file pickers work
        webView.uiDelegate = context.coordinator

        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        // Load the mobile app HTML from the app bundle
        let fileName = "index"
        let folder   = "mobile-app"

        if let url = Bundle.main.url(forResource: fileName,
                                     withExtension: "html",
                                     subdirectory: folder) {
            let readAccess = url.deletingLastPathComponent()
            webView.loadFileURL(url, allowingReadAccessTo: readAccess)
        } else if let url = Bundle.main.url(forResource: "index",
                                            withExtension: "html") {
            // Fallback: root-level index.html
            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
    }

    // MARK: – Coordinator (handles file upload dialogs)

    class Coordinator: NSObject, WKUIDelegate {

        // Holds a ref so the picker isn't deallocated before completion
        private var completionHandler: (([URL]?) -> Void)?
        private var pickerController: UIViewController?

        // Called by WebKit whenever <input type="file"> is tapped
        func webView(_ webView: WKWebView,
                     runOpenPanelWith parameters: WKOpenPanelParameters,
                     initiatedByFrame frame: WKFrameInfo,
                     completionHandler: @escaping ([URL]?) -> Void) {

            self.completionHandler = completionHandler

            // Accepted types: audio + video (matches the HTML accept attribute)
            let audioTypes: [UTType] = [.audio, .mp3, .mpeg4Audio, .wav, .aiff]
            let videoTypes: [UTType] = [.movie, .video, .mpeg4Movie, .quickTimeMovie]
            let allTypes   = audioTypes + videoTypes

            let docPicker = UIDocumentPickerViewController(forOpeningContentTypes: allTypes,
                                                          asCopy: true)
            docPicker.delegate      = self
            docPicker.allowsMultipleSelection = parameters.allowsMultipleSelection
            docPicker.modalPresentationStyle  = .formSheet

            self.pickerController = docPicker

            // Present from the top-most view controller
            DispatchQueue.main.async {
                if let root = UIApplication.shared.connectedScenes
                    .compactMap({ $0 as? UIWindowScene })
                    .first?.windows.first?.rootViewController {
                    var top = root
                    while let presented = top.presentedViewController {
                        top = presented
                    }
                    top.present(docPicker, animated: true)
                }
            }
        }
    }
}

// MARK: – UIDocumentPickerDelegate

extension WebView.Coordinator: UIDocumentPickerDelegate {

    func documentPicker(_ controller: UIDocumentPickerViewController,
                        didPickDocumentsAt urls: [URL]) {
        completionHandler?(urls)
        completionHandler = nil
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        completionHandler?(nil)
        completionHandler = nil
    }
}

// MARK: – ContentView

struct ContentView: View {
    var body: some View {
        WebView()
            .ignoresSafeArea()
    }
}

#Preview {
    ContentView()
}

