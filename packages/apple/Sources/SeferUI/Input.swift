import SwiftUI
import SeferBrand

/// A text field in a box, outside a `Form` (which draws its own). The web package's `Input` is the twin, and `Textarea` is this with
/// `lines` above one: it starts that tall and grows with what is typed.
public struct Input: View {
    var prompt: String
    @Binding var text: String
    var lines: Int
    @FocusState private var focused: Bool
    @Environment(\.brandTheme) private var theme

    /// `prompt` shows while it is empty, and is what VoiceOver calls it.
    public init(_ prompt: String, text: Binding<String>, lines: Int = 1) {
        self.prompt = prompt
        _text = text
        self.lines = lines
    }

    public var body: some View {
        TextField(prompt, text: $text, axis: lines > 1 ? .vertical : .horizontal)
            .textFieldStyle(.plain)
            .font(BrandFont.input)
            .labelsHidden()
            .lineLimit(lines...max(lines, 8))
            .focused($focused)
            .padding(.horizontal, 10).padding(.vertical, 7)
            .frame(minHeight: pointerOrTouch(0, 44))
            .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusMedium).stroke(focused ? theme.ring : theme.input, lineWidth: focused ? 2 : 1).allowsHitTesting(false))
            .accessibilityLabel(prompt)
    }
}
