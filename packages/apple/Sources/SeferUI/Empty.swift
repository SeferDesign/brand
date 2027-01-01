import SwiftUI
import SeferBrand

/// What a page or a pane says when it has nothing to show, or could not load: an icon, a title, a line of description and a button,
/// each only if given, in the middle of the room there is. The web package's `Empty` is the twin.
public struct Empty<Actions: View>: View {
    var title: String?
    var icon: String?
    var description: String?
    @ViewBuilder var actions: Actions
    @Environment(\.brandTheme) private var theme

    public init(_ title: String? = nil, icon: String? = nil, description: String? = nil, @ViewBuilder actions: () -> Actions) {
        self.title = title
        self.icon = icon
        self.description = description
        self.actions = actions()
    }

    public var body: some View {
        VStack(spacing: 10) {
            if let icon { Lucide(icon, size: 28 * BrandFont.scale).foregroundStyle(theme.subtleForeground).accessibilityHidden(true) }
            if let title { Text(title).font(BrandFont.heading).foregroundStyle(theme.foreground).accessibilityAddTraits(.isHeader) }
            // On its own it is the message, so it takes the body's size.
            if let description { Text(description).font(title == nil ? BrandFont.body : BrandFont.small).foregroundStyle(theme.mutedForeground) }
            actions
        }
        .multilineTextAlignment(.center)
        .padding(24)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .accessibilityElement(children: .contain)
    }
}

extension Empty where Actions == EmptyView {
    public init(_ title: String? = nil, icon: String? = nil, description: String? = nil) {
        self.init(title, icon: icon, description: description) { EmptyView() }
    }
}
