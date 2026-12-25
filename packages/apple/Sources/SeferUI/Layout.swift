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

/// A capsule chip: a hairline outline and small quiet text, with an optional Lucide icon (tinted by `iconTint`, else `tint`), a color dot
/// (`color`, a client's or a calendar's), a source's logo (`source`) and a quieter `detail` after the text. Never cut off: a chip longer than
/// the line wraps its text instead.
///
/// A chip that can be taken away takes `onRemove` (named by `removeLabel`, else "Remove <text>"); `action` is another button at its end.
/// One that does something when pressed takes `onTap`.
public struct Chip: View {
    /// A button at a chip's end: a Lucide icon, what it is called, and what it does. `title` is a word shown after the icon; with
    /// `onHover` the Mac shows it only while the chip is pointed at (an iPhone or iPad always does, and VoiceOver has it either way).
    public struct Action {
        public var icon: String
        public var label: String
        public var title: String?
        public var onHover: Bool
        public var perform: @MainActor () -> Void

        public init(icon: String, label: String, title: String? = nil, onHover: Bool = false, perform: @escaping @MainActor () -> Void) {
            self.icon = icon
            self.label = label
            self.title = title
            self.onHover = onHover
            self.perform = perform
        }
    }

    public var text: String
    public var icon: String?
    public var source: String?
    public var color: Color?
    public var tint: Color?
    public var iconTint: Color?
    public var detail: String?
    public var removeLabel: String?
    public var action: Action?
    public var onRemove: (@MainActor () -> Void)?
    public var onTap: (@MainActor () -> Void)?
    @Environment(\.brandTheme) private var theme
    @State private var hovering = false

    public init(_ text: String, icon: String? = nil, color: Color? = nil, tint: Color? = nil, iconTint: Color? = nil, source: String? = nil, detail: String? = nil,
                removeLabel: String? = nil, action: Action? = nil, onRemove: (@MainActor () -> Void)? = nil,
                onTap: (@MainActor () -> Void)? = nil) {
        self.text = text
        self.icon = icon
        self.source = source
        self.color = color
        self.tint = tint
        self.iconTint = iconTint
        self.detail = detail
        self.removeLabel = removeLabel
        self.action = action
        self.onRemove = onRemove
        self.onTap = onTap
    }

    private var buttons: [Action] {
        [action, onRemove.map { Action(icon: "x", label: removeLabel ?? "Remove \(text)", perform: $0) }].compactMap { $0 }
    }

    private func shows(_ button: Action) -> Bool {
        #if os(macOS)
        !button.onHover || hovering
        #else
        true
        #endif
    }

    public var body: some View {
        let tint = tint ?? theme.mutedForeground
        let buttons = buttons.filter(shows)
        HStack(spacing: 4) {
            if let onTap {
                Button { onTap() } label: { label(tint).contentShape(Rectangle()) }.buttonStyle(.plain)
            } else {
                label(tint)
            }
            ForEach(Array(buttons.enumerated()), id: \.offset) { _, button in
                Button { button.perform() } label: { buttonLabel(button) }
                    .buttonStyle(HoverButtonStyle())
                    .accessibilityLabel(button.label)
                    .help(button.label)
            }
        }
        .font(BrandFont.small.weight(.medium))
        .foregroundStyle(tint)
        .padding(.leading, 8)
        .padding(.trailing, buttons.isEmpty ? 8 : 2)
        .padding(.vertical, buttons.isEmpty ? 2.5 : 1)
        .background(onTap != nil && hovering ? theme.hover : .clear, in: Capsule())
        .overlay(Capsule().strokeBorder(theme.divider, lineWidth: 1))
        .contentShape(Capsule())
        .onHover { hovering = $0 }
        .modifier(HiddenAction(action: action.flatMap { shows($0) ? nil : $0 }))
    }

    private func label(_ tint: Color) -> some View {
        HStack(spacing: 4) {
            if let color { Circle().fill(color).frame(width: 8, height: 8) }
            if let source { SourceLogo(source: source, size: 12) }
            if let icon { Lucide(icon, size: 12).foregroundStyle(iconTint ?? tint) }
            Text(text).fixedSize(horizontal: false, vertical: true)
            if let detail { Text(detail).fontWeight(.regular) }
        }
    }

    @ViewBuilder private func buttonLabel(_ button: Action) -> some View {
        if let title = button.title {
            HStack(spacing: 3) {
                Lucide(button.icon, size: 11 * BrandFont.scale)
                Text(title)
            }
            .foregroundStyle(theme.primary)
            .padding(.horizontal, 6).frame(minHeight: 18 * BrandFont.scale)
            .contentShape(Capsule())
        } else {
            Lucide(button.icon, size: 11 * BrandFont.scale).frame(width: 18 * BrandFont.scale, height: 18 * BrandFont.scale).contentShape(Rectangle())
        }
    }

    /// VoiceOver's way to a button that is out of sight until the pointer is over the chip.
    private struct HiddenAction: ViewModifier {
        var action: Action?

        func body(content: Content) -> some View {
            if let action {
                content.accessibilityElement(children: .combine).accessibilityAction(named: action.label) { action.perform() }
            } else {
                content
            }
        }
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
        .padding(.horizontal, BrandLayout.listInset).padding(.vertical, 8)
    }
}

extension FilterBar where Leading == EmptyView {
    /// A filter bar with no leading control.
    public init(isActive: Bool, overflow: Overflow = .wrap, onClear: @escaping () -> Void, @ViewBuilder chips: () -> Chips) {
        self.init(isActive: isActive, overflow: overflow, onClear: onClear, leading: { EmptyView() }, chips: chips)
    }
}
