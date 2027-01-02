#if os(macOS)
import AppKit
import SwiftUI
import Testing
@testable import SeferUI

@MainActor @Observable private final class Box { var text = ""; var sent = 0 }

private struct Host: View {
    @Bindable var box: Box
    var body: some View { Composer(text: $box.text, placeholder: "Write a comment…") { box.sent += 1 }.frame(width: 400) }
}

@MainActor private func field(in view: NSView) -> NSTextField? {
    (view as? NSTextField) ?? view.subviews.lazy.compactMap { field(in: $0) }.first
}

/// Return writes a new line and ⌘Return sends. The window is off every display and never made key.
@MainActor @Test func returnInTheComposerStartsALineAndCommandReturnSends() async throws {
    let window = NSWindow(contentRect: NSRect(x: -20000, y: -20000, width: 400, height: 200), styleMask: [.titled], backing: .buffered, defer: false)
    window.isReleasedWhenClosed = false
    defer { window.close() }
    let box = Box()
    window.contentView = NSHostingView(rootView: Host(box: box))
    window.orderBack(nil)
    try await Task.sleep(for: .milliseconds(300))
    #expect(window.makeFirstResponder(try #require(field(in: window.contentView!))))
    try await Task.sleep(for: .milliseconds(200))
    func press(_ characters: String, _ code: UInt16, _ flags: NSEvent.ModifierFlags = []) async throws {
        let event = try #require(NSEvent.keyEvent(with: .keyDown, location: .zero, modifierFlags: flags, timestamp: 0, windowNumber: window.windowNumber,
                                                  context: nil, characters: characters, charactersIgnoringModifiers: characters, isARepeat: false, keyCode: code))
        if !window.performKeyEquivalent(with: event) { window.sendEvent(event) }
        try await Task.sleep(for: .milliseconds(100))
    }
    try await press("a", 0)
    try await press("\r", 36)
    try await press("b", 11)
    #expect(box.text == "a\nb")
    #expect(box.sent == 0)
    try await press("\r", 36, .command)
    #expect(box.text == "a\nb")
    #expect(box.sent == 1)
}
#endif
