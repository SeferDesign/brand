import SwiftUI
import SeferBrand

/// A search box for the top of a list: a magnifier and a plain text field on a soft background, with a button that clears it while there is text.
/// Pass `focus` to move the cursor to it (⌘F).
public struct SearchField: View {
    var prompt: String
    @Binding var text: String
    var focus: FocusState<Bool>.Binding?
    @Environment(\.brandTheme) private var theme

    public init(_ prompt: String = "Search", text: Binding<String>, focus: FocusState<Bool>.Binding? = nil) {
        self.prompt = prompt
        _text = text
        self.focus = focus
    }

    public var body: some View {
        HStack(spacing: 6) {
            Lucide("search", size: 13 * BrandFont.scale).foregroundStyle(theme.mutedForeground)
            field
            if !text.isEmpty {
                Button { text = "" } label: { Lucide("x", size: 12 * BrandFont.scale).foregroundStyle(theme.subtleForeground) }
                    .buttonStyle(.plain).accessibilityLabel("Clear the search")
            }
        }
        .padding(.horizontal, 10)
        .frame(minHeight: pointerOrTouch(30, 38))
        .background(theme.hover, in: RoundedRectangle(cornerRadius: BrandLayout.radiusMedium))
        .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusMedium).strokeBorder(theme.divider, lineWidth: 1))
    }

    @ViewBuilder private var field: some View {
        let field = TextField(prompt, text: $text).textFieldStyle(.plain).font(BrandFont.input).labelsHidden().accessibilityLabel(prompt)
        if let focus { field.focused(focus) } else { field }
    }
}

/// A search that takes no room until it is wanted: a magnifier among a row of filters, which opens into a field when tapped (and takes the
/// cursor) and shrinks back when it loses it empty. With text in it, it stays open, with a button that clears it.
public struct SearchChip: View {
    var prompt: String
    @Binding var text: String
    @State private var open = false
    @FocusState private var focused: Bool
    @Environment(\.brandTheme) private var theme

    public init(_ prompt: String = "Search", text: Binding<String>) {
        self.prompt = prompt
        _text = text
    }

    public var body: some View {
        if open || !text.isEmpty {
            HStack(spacing: 6) {
                Lucide("search", size: 13).foregroundStyle(theme.mutedForeground)
                TextField(prompt, text: $text).textFieldStyle(.plain).font(BrandFont.input).labelsHidden().focused($focused).frame(width: 150 * BrandFont.scale)
                    .accessibilityLabel(prompt)
                if !text.isEmpty {
                    Button { text = ""; focused = true } label: { Lucide("x", size: 12).foregroundStyle(theme.mutedForeground) }
                        .buttonStyle(.plain).accessibilityLabel("Clear the search")
                }
            }
            .padding(.horizontal, 8).frame(minHeight: 24)
            .background(theme.hover, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
            .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall).strokeBorder(theme.divider, lineWidth: 1))
            .onAppear { if open { focused = true } }
            .onChange(of: focused) { if !focused && text.isEmpty { open = false } }
        } else {
            OptionChip(title: nil, icon: "search", on: false, label: prompt) { open = true }
                .help(prompt)
        }
    }
}
