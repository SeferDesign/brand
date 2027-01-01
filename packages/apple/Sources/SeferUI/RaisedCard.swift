import SwiftUI
import SeferBrand

// Closer things are lighter in the dark, and lit from above. The web package has the same in `Card`, `Dialog` and its menus.

private struct LitEdge: ViewModifier {
    var radius: CGFloat
    @Environment(\.brandTheme) private var theme

    func body(content: Content) -> some View {
        content.overlay {
            RoundedRectangle(cornerRadius: radius, style: .continuous)
                .strokeBorder(theme.edgeHighlight, lineWidth: 1)
                // Only the top: it fades out by the bottom of the corners.
                // brand-allow: a mask's black and clear are how much shows, not colors.
                .mask(alignment: .top) { LinearGradient(colors: [.black, .clear], startPoint: .top, endPoint: .bottom).frame(height: radius) }
                .allowsHitTesting(false)
        }
    }
}

private struct RaisedCard: ViewModifier {
    var radius: CGFloat
    @Environment(\.brandTheme) private var theme

    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        content
            .background(theme.card, in: shape)
            .overlay { shape.strokeBorder(theme.divider).allowsHitTesting(false) }
            .litEdge(radius: radius)
    }
}

extension View {
    /// The light top edge of a raised or floating surface (`edgeHighlight`, clear in a theme that does not light it).
    public func litEdge(radius: CGFloat) -> some View { modifier(LitEdge(radius: radius)) }

    /// A card that stands on the page: the card's color, a hairline and the lit edge. The web's `Card`.
    public func raisedCard(radius: CGFloat = BrandLayout.radius) -> some View { modifier(RaisedCard(radius: radius)) }
}
