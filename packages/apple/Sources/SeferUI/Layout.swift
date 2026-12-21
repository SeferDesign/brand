import SwiftUI
import SeferBrand

// The small layout pieces every app draws the same way: a hairline, a capsule chip, a strip of chips, a wrapping layout and the filter bar.
// The web package (`@seferdesign/ui`) has the same four: Hairline, Chip, GroupStrip, FilterBar.

/// A hairline between two parts of a page. It takes the axis of its stack (a line across a `VStack`, a line down an `HStack`) like
/// `Divider`, but draws only the brand's `divider` color: a `Divider` paints the system's separator color as well, which on the Mac makes it
/// about twice as dark as the borders drawn around cards and chips.
public struct Hairline: View {
    @Environment(\.brandTheme) private var theme

    public init() {}

    public var body: some View { Divider().opacity(0).overlay(theme.divider) }
}

/// A capsule chip: a hairline outline and small quiet text, with an optional Lucide icon (tinted by `iconTint`, else `tint`) and a color dot
/// (`color`, a client's or a calendar's). Never cut off: a chip longer than the line wraps its text instead.
public struct Chip: View {
    public var text: String
    public var icon: String?
    public var color: Color?
    public var tint: Color?
    public var iconTint: Color?
    @Environment(\.brandTheme) private var theme

    public init(_ text: String, icon: String? = nil, color: Color? = nil, tint: Color? = nil, iconTint: Color? = nil) {
        self.text = text
        self.icon = icon
        self.color = color
        self.tint = tint
        self.iconTint = iconTint
    }

    public var body: some View {
        let tint = tint ?? theme.mutedForeground
        HStack(spacing: 4) {
            if let color { Circle().fill(color).frame(width: 8, height: 8) }
            if let icon { Lucide(icon, size: 12).foregroundStyle(iconTint ?? tint) }
            Text(text).fixedSize(horizontal: false, vertical: true)
        }
        .font(BrandFont.small.weight(.medium))
        .foregroundStyle(tint)
        .padding(.horizontal, 8)
        .padding(.vertical, 2.5)
        .overlay(Capsule().strokeBorder(theme.divider, lineWidth: 1))
    }
}

/// A quiet strip of chips above a list, not rows in it (a day's birthdays): they wrap onto more lines, and nothing shows while there are none.
/// Give it the chips, or a collection and a chip for each; pass `isEmpty` with the first form when the chips come from a condition.
public struct GroupStrip<Content: View>: View {
    var isEmpty: Bool
    @ViewBuilder var content: Content

    public init(isEmpty: Bool = false, @ViewBuilder content: () -> Content) {
        self.isEmpty = isEmpty
        self.content = content()
    }

    public var body: some View {
        if !isEmpty {
            FlowLayout(spacing: 6) { content }
                .padding(.horizontal, 20).padding(.vertical, 8)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
    }
}

extension GroupStrip {
    /// A chip for each of `data`.
    public init<Data: RandomAccessCollection, Item: View>(_ data: Data, @ViewBuilder content: @escaping (Data.Element) -> Item)
    where Data.Element: Identifiable, Content == ForEach<Data, Data.Element.ID, Item> {
        self.init(isEmpty: data.isEmpty) { ForEach(data, content: content) }
    }
}

/// Wraps its children onto new lines, left to right (chips, tags).
public struct FlowLayout: Layout {
    public var spacing: CGFloat

    public init(spacing: CGFloat = 6) { self.spacing = spacing }

    public func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        // Takes the whole width it is offered (not just its widest row), so it is placed at the width it was measured at and wraps
        // into the same rows both times.
        let size = arrange(proposal.width ?? .infinity, subviews).size
        return CGSize(width: proposal.width ?? size.width, height: size.height)
    }

    public func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let result = arrange(bounds.width, subviews)
        for (index, origin) in result.origins.enumerated() {
            subviews[index].place(at: CGPoint(x: bounds.minX + origin.x, y: bounds.minY + origin.y), proposal: ProposedViewSize(width: bounds.width, height: nil))
        }
    }

    private func arrange(_ width: CGFloat, _ subviews: Subviews) -> (size: CGSize, origins: [CGPoint]) {
        var origins: [CGPoint] = []
        var x: CGFloat = 0
        var y: CGFloat = 0
        var rowHeight: CGFloat = 0
        var maxX: CGFloat = 0
        for subview in subviews {
            // Offered at most the line's width: a long one wraps its own text rather than running past the edge.
            let size = subview.sizeThatFits(ProposedViewSize(width: width.isFinite ? width : nil, height: nil))
            if x > 0, x + size.width > width {
                x = 0
                y += rowHeight + spacing
                rowHeight = 0
            }
            origins.append(CGPoint(x: x, y: y))
            x += size.width + spacing
            rowHeight = max(rowHeight, size.height)
            maxX = max(maxX, x - spacing)
        }
        return (CGSize(width: maxX, height: y + rowHeight), origins)
    }
}

/// The row of filters under a page's title, the same on every page that has one: an optional leading control (the Select button), then
/// the filters as chips (`RichMenuPicker` with `collapsedAt`, `OptionChip`, a menu drawn with `OptionChipLabel`), each only its icon while
/// nothing is chosen, and a quiet Clear at the end while any filter is set. Give it the chips as separate views (no `HStack` around them) so they can wrap.
/// With room it is one row, the chips at the right; without, on an iPhone or a narrow window, the chips wrap onto more rows (`.wrap`) or scroll
/// sideways (`.scroll`, for a page with many of them).
public struct FilterBar<Leading: View, Chips: View>: View {
    public enum Overflow: Sendable { case wrap, scroll }

    var isActive: Bool
    var overflow: Overflow
    var onClear: () -> Void
    @ViewBuilder var leading: Leading
    @ViewBuilder var chips: Chips

    public init(isActive: Bool, overflow: Overflow = .wrap, onClear: @escaping () -> Void, @ViewBuilder leading: () -> Leading, @ViewBuilder chips: () -> Chips) {
        self.isActive = isActive
        self.overflow = overflow
        self.onClear = onClear
        self.leading = leading()
        self.chips = chips()
    }

    private var clear: some View {
        Group {
            if isActive {
                Button("Clear", action: onClear).buttonStyle(.quiet).accessibilityLabel("Clear filters")
            }
        }
    }

    public var body: some View {
        Group {
            switch overflow {
            case .wrap:
                ViewThatFits(in: .horizontal) {
                    HStack(spacing: 8) { leading; Spacer(minLength: 0); chips; clear }
                    FlowLayout(spacing: 8) { leading; chips; clear }
                }
            case .scroll:
                HStack(spacing: 8) {
                    leading
                    ViewThatFits(in: .horizontal) {
                        HStack(spacing: 8) { Spacer(minLength: 0); chips; clear }
                        ScrollView(.horizontal, showsIndicators: false) { HStack(spacing: 8) { chips; clear } }
                    }
                }
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.horizontal, 14).padding(.vertical, 8)
    }
}

extension FilterBar where Leading == EmptyView {
    /// A filter bar with no leading control.
    public init(isActive: Bool, overflow: Overflow = .wrap, onClear: @escaping () -> Void, @ViewBuilder chips: () -> Chips) {
        self.init(isActive: isActive, overflow: overflow, onClear: onClear, leading: { EmptyView() }, chips: chips)
    }
}
