import SwiftUI
import SeferBrand

// The switch for the calm look (guidelines/calm.md). An app that has moved sets it once on its wide layout; the sidebar and group cards
// then draw the new way. Apps that have not are unchanged.

extension EnvironmentValues {
    @Entry public var brandCalm = false
}

extension View {
    public func calmLook(_ on: Bool = true) -> some View { environment(\.brandCalm, on) }
}

/// Two or three views of the same page, as one quiet control: a tinted track with the chosen one on the page's color.
public struct CalmSegments<Value: Hashable>: View {
    @Binding var selection: Value
    var options: [(value: Value, title: String)]
    @Environment(\.brandTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled

    public init(selection: Binding<Value>, options: [(value: Value, title: String)]) {
        _selection = selection
        self.options = options
    }

    public var body: some View {
        HStack(spacing: 0) {
            ForEach(options, id: \.value) { option in
                let chosen = option.value == selection
                Button { selection = option.value } label: {
                    Text(option.title).font(BrandFont.sized(13))
                        .foregroundStyle(theme.foreground)
                        .padding(.horizontal, 14).padding(.vertical, 4)
                        .background(chosen ? theme.background : .clear, in: RoundedRectangle(cornerRadius: 6))
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(chosen ? .isSelected : [])
            }
        }
        .padding(2)
        .background(theme.selected, in: RoundedRectangle(cornerRadius: BrandLayout.radiusMedium))
        .fixedSize()
        .opacity(isEnabled ? 1 : 0.5)
    }
}
