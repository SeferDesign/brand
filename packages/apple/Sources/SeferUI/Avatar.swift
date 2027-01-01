import SwiftUI
import SeferBrand

/// A round picture of a person, or the start of their name where there is none or while it loads. The web package's `Avatar` is the
/// twin. Like it, it is decorative: the name is beside it. Where it is not, pass `label` for VoiceOver.
public struct Avatar: View {
    var name: String
    var url: URL?
    var size: CGFloat
    var initials: String?
    var accent: Bool
    var label: String?
    @Environment(\.brandTheme) private var theme

    /// `initials` stand in for a picture, else the name's first letter, as on the web. `accent` draws them in the app's accent, on a wash of it.
    public init(_ name: String, url: URL? = nil, size: CGFloat = 20, initials: String? = nil, accent: Bool = false, label: String? = nil) {
        self.name = name
        self.url = url
        self.size = size
        self.initials = initials
        self.accent = accent
        self.label = label
    }

    static func shown(_ name: String, _ initials: String?) -> String {
        (initials ?? String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(1))).uppercased()
    }

    public var body: some View {
        Group {
            if let url {
                AsyncImage(url: url) { phase in
                    if let image = phase.image { image.resizable().scaledToFill() } else { standIn }
                }
            } else {
                standIn
            }
        }
        .frame(width: size * BrandFont.scale, height: size * BrandFont.scale)
        .background(accent ? theme.accentSoft : theme.muted)
        .clipShape(Circle())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label ?? "")
        .accessibilityHidden(label == nil)
    }

    private var standIn: some View {
        Text(Self.shown(name, initials))
            .font(BrandFont.sized(max(10, size * 0.45), .caption2, weight: accent ? .semibold : .medium))
            .foregroundStyle(accent ? theme.primary : theme.mutedForeground)
    }
}
