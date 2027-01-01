import SwiftUI
import SeferBrand

extension EnvironmentValues {
    /// Whether the header is short of room: its `WordButton`s show their icons alone. `PageHeader` sets it from `compactBelow`.
    @Entry public var headerCompact = false
}

/// An action as words and an icon, with no box: in a header or a page's title, or at the end of a row.
public struct WordButton: View {
    var title: String
    var icon: String?
    var short: String?
    var prominent: Bool
    var action: () -> Void
    @Environment(\.brandTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.headerCompact) private var compact

    /// `prominent` is the page's main action, in the accent. `short` stays beside the icon in a narrow header (a count, a number);
    /// without an icon the title stays.
    public init(_ title: String, icon: String? = nil, short: String? = nil, prominent: Bool = false, action: @escaping () -> Void) {
        self.title = title
        self.icon = icon
        self.short = short
        self.prominent = prominent
        self.action = action
    }

    public var body: some View {
        // Where it is touched, the target is taller than the words without taking more room.
        let reach = pointerOrTouch(0, 13)
        Button(action: action) {
            HStack(spacing: 6) {
                if let icon { Lucide(icon, size: 15 * BrandFont.scale) }
                if !compact || icon == nil { Text(title) } else if let short { Text(short) }
            }
            .font(BrandFont.sized(14, weight: prominent ? .medium : .regular))
            .foregroundStyle(prominent ? theme.primary : theme.mutedForeground)
            .fixedSize()
            .padding(.vertical, reach).contentShape(Rectangle()).padding(.vertical, -reach)
        }
        .buttonStyle(.hover)
        .help(title)
        .accessibilityLabel(title)
        .opacity(isEnabled ? 1 : 0.5)
    }
}
