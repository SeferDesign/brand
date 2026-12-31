import SwiftUI
import SeferBrand

// A group of rows: its heading, then the rows, with no card around them. Only the heading is clipped and backed by the page, so rows do not
// show through while it is pinned. `groupCardBody`, `GroupCardStart` and `GroupCardEnd` draw nothing: they are here for the lists that use them.

private struct GroupCardHeader: ViewModifier {
    @Environment(\.brandTheme) private var theme
    var folded: Bool

    func body(content: Content) -> some View {
        let bottom = folded ? BrandLayout.radiusSmall : 0
        let shape = UnevenRoundedRectangle(topLeadingRadius: BrandLayout.radiusSmall, bottomLeadingRadius: bottom, bottomTrailingRadius: bottom, topTrailingRadius: BrandLayout.radiusSmall)
        content.clipShape(shape).background(theme.background)
    }
}

public extension View {
    /// A whole group (its heading and rows in one stack).
    func groupCard() -> some View { clipShape(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall)) }
    /// The heading of a group built in pieces (a lazy list's section). `folded` rounds all four corners, as nothing is under it.
    func groupCardHeader(folded: Bool = false) -> some View { modifier(GroupCardHeader(folded: folded)) }
    /// A row, or a stack of rows, between a group's heading and its end.
    func groupCardBody() -> some View { self }
}

/// The top of a group with no heading.
public struct GroupCardStart: View {
    public init() {}
    public var body: some View { EmptyView() }
}

/// The bottom of a group built in pieces.
public struct GroupCardEnd: View {
    public init() {}
    public var body: some View { EmptyView() }
}
