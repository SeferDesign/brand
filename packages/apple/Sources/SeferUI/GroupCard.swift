import SwiftUI
import SeferBrand

// A group of rows as one card: its heading is a strip at the top, no space is left under the last row. The web package has the same as
// `task-group` in `@seferdesign/ui/shell`. Margins are the caller's: `BrandLayout.listInset` at the sides, `BrandLayout.listGap` between cards.

private struct GroupCard: ViewModifier {
    @Environment(\.brandTheme) private var theme

    @Environment(\.brandCalm) private var calm

    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: BrandLayout.radiusSmall)
        content.clipShape(shape).overlay { shape.strokeBorder(calm ? .clear : theme.divider).allowsHitTesting(false) }
    }
}

private struct GroupCardHeader: ViewModifier {
    @Environment(\.brandTheme) private var theme
    var folded: Bool

    @Environment(\.brandCalm) private var calm

    func body(content: Content) -> some View {
        let bottom = folded ? BrandLayout.radiusSmall : 0
        let shape = UnevenRoundedRectangle(topLeadingRadius: BrandLayout.radiusSmall, bottomLeadingRadius: bottom, bottomTrailingRadius: bottom, topTrailingRadius: BrandLayout.radiusSmall)
        // The page behind the corners, so rows do not show through them while the heading is pinned.
        content.clipShape(shape).overlay { shape.strokeBorder(calm ? .clear : theme.divider).allowsHitTesting(false) }.background(theme.background)
    }
}

private struct GroupCardSides: ViewModifier {
    @Environment(\.brandTheme) private var theme

    @Environment(\.brandCalm) private var calm

    func body(content: Content) -> some View {
        content.overlay {
            HStack(spacing: 0) { theme.divider.frame(width: 1); Spacer(minLength: 0); theme.divider.frame(width: 1) }.opacity(calm ? 0 : 1).allowsHitTesting(false)
        }
    }
}

public extension View {
    /// A whole group (its heading and rows in one stack) as a card.
    func groupCard() -> some View { modifier(GroupCard()) }
    /// The heading of a card built in pieces (a lazy list's section). `folded` rounds all four corners, as nothing is under it.
    func groupCardHeader(folded: Bool = false) -> some View { modifier(GroupCardHeader(folded: folded)) }
    /// A row, or a stack of rows, between a card's heading and its end.
    func groupCardBody() -> some View { modifier(GroupCardSides()) }
}

private struct GroupCardEdge: View {
    @Environment(\.brandTheme) private var theme
    var top: Bool
    @Environment(\.brandCalm) private var calm

    var body: some View {
        let radius = BrandLayout.radiusSmall
        let card = UnevenRoundedRectangle(topLeadingRadius: top ? radius : 0, bottomLeadingRadius: top ? 0 : radius,
                                          bottomTrailingRadius: top ? 0 : radius, topTrailingRadius: top ? radius : 0)
        ZStack {
            // What is outside the corner is painted as the page, covering the row's own square corner.
            Outside(card: card).fill(theme.background, style: FillStyle(eoFill: true))
            // The border's other end is cut off: only this end of a taller card is drawn.
            card.strokeBorder(theme.divider).frame(height: radius * 2).frame(height: radius, alignment: top ? .top : .bottom).clipped()
        }
        .frame(height: radius)
        .opacity(calm ? 0 : 1)
        // Over the first or last row, so the card takes no room of its own.
        .padding(top ? .bottom : .top, -radius)
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }

    private struct Outside: Shape {
        var card: UnevenRoundedRectangle
        func path(in rect: CGRect) -> Path {
            var path = Path(rect)
            path.addPath(card.path(in: rect))
            return path
        }
    }
}

/// The top of a card with no heading: put it before the first row.
public struct GroupCardStart: View {
    public init() {}
    public var body: some View { GroupCardEdge(top: true).zIndex(1) }
}

/// The bottom of a card built in pieces: put it after the last row.
public struct GroupCardEnd: View {
    public init() {}
    public var body: some View { GroupCardEdge(top: false) }
}
