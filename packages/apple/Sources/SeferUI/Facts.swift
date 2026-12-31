import SwiftUI
import SeferBrand

// A few figures about one thing, side by side. The web package (`@seferdesign/ui`) has the same `Facts` and `Fact`.

/// A row of `Fact`s with a hairline above and below. Short of room, they stack.
public struct Facts<Content: View>: View {
    @ViewBuilder var content: Content
    @Environment(\.brandTheme) private var theme

    var topRule: Bool

    /// `topRule` false for figures straight under a page's header, whose hairline is already there.
    public init(topRule: Bool = true, @ViewBuilder content: () -> Content) {
        self.topRule = topRule
        self.content = content()
    }

    public var body: some View {
        VStack(spacing: 0) {
            if topRule { theme.divider.frame(height: 1) }
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .top, spacing: 40) { content }
                VStack(alignment: .leading, spacing: 16) { content }
            }
            .padding(.vertical, 16)
            theme.divider.frame(height: 1)
        }
    }
}

/// One figure: a quiet `label`, the value large, and under it whatever explains it (a line of text, a `ProgressBar`, a link).
public struct Fact<Detail: View>: View {
    var label: String
    var value: String
    @ViewBuilder var detail: Detail
    @Environment(\.brandTheme) private var theme

    public init(_ label: String, value: String, @ViewBuilder detail: () -> Detail) {
        self.label = label
        self.value = value
        self.detail = detail()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 5) {
            Text(label).font(BrandFont.sized(12)).foregroundStyle(theme.mutedForeground)
            Text(value).font(BrandFont.sized(17, .headline, weight: .semibold)).foregroundStyle(theme.foreground)
            detail.font(BrandFont.sized(12)).foregroundStyle(theme.mutedForeground)
        }
        .frame(minWidth: 160, maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .contain)
    }
}

extension Fact where Detail == EmptyView {
    public init(_ label: String, value: String) { self.init(label, value: value) { EmptyView() } }
}
