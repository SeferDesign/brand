import SwiftUI
import SeferBrand

/// A checkbox that can also be partly checked (a folder with some of its files staged). The web package's `Checkbox` is the twin.
/// A setting that is on or off is a `Toggle`; this is for ticking rows.
public struct Checkbox: View {
    public enum State: Sendable { case off, on, mixed }

    var state: State
    var label: String
    var action: () -> Void

    /// `label` is what VoiceOver calls it; nothing is drawn beside the box.
    public init(state: State, label: String, action: @escaping () -> Void) {
        self.state = state
        self.label = label
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            Box(state: state)
                // The target is bigger than the box: 44 pt where it is touched.
                .contentShape(Rectangle().inset(by: pointerOrTouch(-4, -14)))
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
        .accessibilityValue(state == .on ? "checked" : state == .off ? "not checked" : "partly checked")
    }

    /// Its own view, to read whether the keyboard is on the button around it.
    private struct Box: View {
        var state: State
        @Environment(\.brandTheme) private var theme
        @Environment(\.isFocused) private var focused

        var body: some View {
            let shape = RoundedRectangle(cornerRadius: 4)
            shape
                .fill(state == .off ? theme.background : theme.primary)
                .overlay(shape.stroke(state == .off ? theme.input : theme.primary))
                .overlay {
                    if state != .off { Lucide(state == .on ? "check" : "minus", size: 10 * BrandFont.scale).foregroundStyle(theme.primaryForeground) }
                }
                .frame(width: 14 * BrandFont.scale, height: 14 * BrandFont.scale)
                .overlay { if focused { RoundedRectangle(cornerRadius: 6).stroke(theme.ring, lineWidth: 2).padding(-3) } }
        }
    }
}
