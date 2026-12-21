import SwiftUI
#if os(macOS)
import AppKit
#else
import UIKit
#endif

/// A color as plain numbers, so one palette builds an `NSColor` on the Mac and a `UIColor` on iPhone and iPad.
public struct Tone: Sendable, Equatable {
    public var red: Double, green: Double, blue: Double, alpha: Double

    public init(red: Double, green: Double, blue: Double, alpha: Double = 1) {
        (self.red, self.green, self.blue, self.alpha) = (red, green, blue, alpha)
    }

    /// `Tone(0x0F766E)`, or `Tone(0x000000, alpha: 0.045)` for a wash.
    public init(_ hex: UInt32, alpha: Double = 1) {
        self.init(red: Double((hex >> 16) & 255) / 255, green: Double((hex >> 8) & 255) / 255, blue: Double(hex & 255) / 255, alpha: alpha)
    }

    /// "#0f766e" (or without the #); nil if it is not a six-digit hex color.
    public init?(hex: String?) {
        guard var text = hex?.trimmingCharacters(in: .whitespaces), !text.isEmpty else { return nil }
        if text.hasPrefix("#") { text.removeFirst() }
        guard text.count == 6, let value = UInt32(text, radix: 16) else { return nil }
        self.init(value)
    }
}

// The system resolves a dynamic color on whatever thread is drawing, never on the main actor, so everything it calls is nonisolated.
#if os(macOS)
private nonisolated func platformColor(_ tone: Tone) -> NSColor { NSColor(srgbRed: tone.red, green: tone.green, blue: tone.blue, alpha: tone.alpha) }
#else
private nonisolated func platformColor(_ tone: Tone) -> UIColor { UIColor(red: tone.red, green: tone.green, blue: tone.blue, alpha: tone.alpha) }
#endif

extension Color {
    /// A color that is the same in light and dark.
    public init(_ tone: Tone) {
        self.init(.sRGB, red: tone.red, green: tone.green, blue: tone.blue, opacity: tone.alpha)
    }

    /// A color that follows the system appearance.
    public init(light: Tone, dark: Tone) {
        #if os(macOS)
        self.init(nsColor: NSColor(name: nil) { @Sendable appearance in
            appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? platformColor(dark) : platformColor(light)
        })
        #else
        self.init(uiColor: UIColor { @Sendable traits in traits.userInterfaceStyle == .dark ? platformColor(dark) : platformColor(light) })
        #endif
    }

    /// "#019eff" (or without the #), as a color; nil if it is not a hex color. For a color a person chose (a client's, a calendar's).
    public init?(hex: String?) {
        guard let tone = Tone(hex: hex) else { return nil }
        self.init(tone)
    }
}
