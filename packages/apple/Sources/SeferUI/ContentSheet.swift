import SwiftUI
import SeferBrand

// The calm look (guidelines/calm.md): the page as an inset sheet in the window's chrome, rows without cards, one quiet line each.
// The web package (`@seferdesign/ui`) has the same: ContentSheet, ListRow, MetaText, Properties, Property.

extension EnvironmentValues {
    /// The Mac's gap before the sheet, for an app that lays out its own sidebar: 0 beside the sidebar (its margin is the gap),
    /// `BrandLayout.sheetInset` with the sidebar away. nil (the default) suits a split view: the sheet's edge lies on its divider.
    @Entry public var brandSheetLeading: CGFloat?
}

private struct SheetSplitKey: PreferenceKey {
    static var defaultValue: CGFloat? { nil }
    static func reduce(value: inout CGFloat?, nextValue: () -> CGFloat?) { value = value ?? nextValue() }
}

extension View {
    /// A page split in two inside its sheet (a list and what is chosen in it): the line between them, `width` in from the sheet's
    /// trailing edge, drawn by the sheet so it reaches the top, up beside the toolbar. nil draws none.
    public func sheetSplit(trailing width: CGFloat?) -> some View { preference(key: SheetSplitKey.self, value: width) }
}

/// What a page may draw in: the sheet's own shape. On the Mac its top is a margin down from the content's, so a page's own background
/// cannot fill the chrome above the sheet or square off its corners. On an iPad the content starts under the navigation bar: only the
/// bottom corners are cut.
private struct PageShape: Shape {
    var radius: CGFloat
    var top: CGFloat
    var bottomRadius: CGFloat

    func path(in rect: CGRect) -> Path {
        #if os(macOS)
        UnevenRoundedRectangle(topLeadingRadius: radius, bottomLeadingRadius: bottomRadius, bottomTrailingRadius: bottomRadius, topTrailingRadius: radius)
            .path(in: CGRect(x: rect.minX, y: rect.minY + top, width: rect.width, height: max(rect.height - top, 0)))
        #else
        UnevenRoundedRectangle(bottomLeadingRadius: bottomRadius, bottomTrailingRadius: bottomRadius).path(in: rect)
        #endif
    }
}

/// The page, inset and rounded in the window's `chrome`. Put it inside the `NavigationStack` (and in each pushed page); an inspector stays
/// beside it. On the Mac the sheet runs up under the window's toolbar, so the page's title and controls lie over its top; on an iPad it
/// starts under the navigation bar. In a compact width (an iPhone, a closed Duo) the page fills the screen with no sheet.
public struct ContentSheet<Content: View>: View {
    var runsToBottom: Bool
    @ViewBuilder var content: Content
    @Environment(\.brandTheme) private var theme
    @Environment(\.horizontalSizeClass) private var sizeClass
    @Environment(\.brandSheetLeading) private var sheetLeading

    /// `runsToBottom` takes the sheet off the screen's bottom edge, with no margin, corners or line there (a Duo opened out).
    public init(runsToBottom: Bool = false, @ViewBuilder content: () -> Content) {
        self.runsToBottom = runsToBottom
        self.content = content()
    }

    public var body: some View {
        // One view tree either way, so what is inside keeps its state when the width changes (a Duo folding).
        let inset = sizeClass != .compact
        let radius = inset ? BrandLayout.radiusSheet : 0
        let edge = inset ? BrandLayout.sheetInset : 0
        let toEdge = inset && runsToBottom
        let bottomRadius = toEdge ? 0 : radius
        let bottomEdge = toEdge ? 0 : edge
        let shape = UnevenRoundedRectangle(
            topLeadingRadius: radius, bottomLeadingRadius: bottomRadius, bottomTrailingRadius: bottomRadius, topTrailingRadius: radius)
        // On the Mac the sidebar's own margin is the gap beside the sheet, and in a split view the sheet's edge lies on the divider so there is one line.
        #if os(macOS)
        let margins = EdgeInsets(top: edge, leading: inset ? sheetLeading ?? -1 : 0, bottom: bottomEdge, trailing: edge)
        #else
        let margins = EdgeInsets(top: edge, leading: edge, bottom: bottomEdge, trailing: edge)
        #endif
        content
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .clipShape(PageShape(radius: radius, top: edge, bottomRadius: bottomRadius))
            .padding(EdgeInsets(top: 0, leading: margins.leading, bottom: margins.bottom, trailing: margins.trailing))
            .background { sheet(shape.fill(theme.background).padding(margins)) }
            .overlay { if inset { sheet(shape.strokeBorder(theme.divider).padding(margins)
                // The bottom line of a sheet that runs to the edge is put just past it.
                .padding(.bottom, toEdge ? -1 : 0)).allowsHitTesting(false) } }
            .overlayPreferenceValue(SheetSplitKey.self) { width in
                if let width, inset {
                    sheet(HStack(spacing: 0) {
                        Spacer(minLength: 0)
                        theme.divider.frame(width: 1)
                        Color.clear.frame(width: width)
                    }
                    .padding(margins))
                    .allowsHitTesting(false)
                }
            }
            .background((inset ? theme.chrome : theme.background).ignoresSafeArea())
            #if os(macOS)
            // The toolbar's own bar would paint over the top of the sheet.
            .toolbarBackgroundVisibility(.hidden, for: .windowToolbar)
            #endif
            .ignoresSafeArea(.container, edges: toEdge ? .bottom : [])
    }

    /// The sheet's own shape: on the Mac it reaches up under the toolbar.
    private func sheet(_ shape: some View) -> some View {
        #if os(macOS)
        shape.ignoresSafeArea(edges: .top)
        #else
        shape
        #endif
    }
}

private struct ListRowStyle: ViewModifier {
    var isSelected: Bool
    var inset: CGFloat
    var margin: CGFloat
    @Environment(\.brandTheme) private var theme
    @State private var hovering = false

    func body(content: Content) -> some View {
        let shape = RoundedRectangle(cornerRadius: BrandLayout.radiusMedium)
        content
            .padding(.horizontal, inset)
            .padding(.vertical, 4)
            // A least height, not a fixed one: a long title or large type wraps and the row grows.
            .frame(maxWidth: .infinity, minHeight: BrandLayout.compactRowHeight, alignment: .leading)
            .background(isSelected ? theme.selected : hovering ? theme.hover : .clear, in: shape)
            .contentShape(shape)
            .onHover { hovering = $0 }
            .padding(.horizontal, margin)
            .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}

extension View {
    /// One line of a list: its least height, and the rounded fill when it is selected or under the pointer. `margin` sets the fill in
    /// from the edges and `inset` the content from the fill; a list already set in passes a margin of 0.
    public func lineRow(isSelected: Bool = false, inset: CGFloat = BrandLayout.rowInset - BrandLayout.sheetInset, margin: CGFloat = BrandLayout.sheetInset) -> some View {
        modifier(ListRowStyle(isSelected: isSelected, inset: inset, margin: margin))
    }
}

/// The quiet text on a row that would otherwise be a chip: a project, a date. `isDanger` is for what is late.
public struct MetaText: View {
    var text: String
    var icon: String?
    var isDanger: Bool
    @Environment(\.brandTheme) private var theme

    public init(_ text: String, icon: String? = nil, isDanger: Bool = false) {
        self.text = text
        self.icon = icon
        self.isDanger = isDanger
    }

    public var body: some View {
        HStack(spacing: 4) {
            if let icon { Lucide(icon, size: 12 * BrandFont.scale) }
            Text(text)
        }
        .font(BrandFont.detail)
        .foregroundStyle(isDanger ? theme.danger : theme.mutedForeground)
    }
}

/// Label and value pairs, for an inspector or a side column: a line each. Give it `Property`s. `labelWidth` fits the longest name.
public struct Properties<Content: View>: View {
    var labelWidth: CGFloat
    var gap: CGFloat
    @ViewBuilder var content: Content

    public init(labelWidth: CGFloat = 80, gap: CGFloat = 0, @ViewBuilder content: () -> Content) {
        self.labelWidth = labelWidth
        self.gap = gap
        self.content = content()
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 0) { content }
            .environment(\.propertyColumn, PropertyColumn(width: labelWidth, gap: gap))
    }
}

struct PropertyColumn {
    var width: CGFloat = 56
    var gap: CGFloat = 9
}

extension EnvironmentValues {
    @Entry var propertyColumn = PropertyColumn()
}

/// One label and its value: in `Properties`, or on its own in a narrow side column.
public struct Property<Value: View>: View {
    var label: String
    @ViewBuilder var value: Value
    @Environment(\.brandTheme) private var theme
    @Environment(\.propertyColumn) private var column

    public init(_ label: String, @ViewBuilder value: () -> Value) {
        self.label = label
        self.value = value()
    }

    public var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: column.gap) {
            Text(label).foregroundStyle(theme.subtleForeground).frame(width: column.width, alignment: .leading)
            value.foregroundStyle(theme.foreground).frame(maxWidth: .infinity, alignment: .leading)
        }
        .font(BrandFont.sized(13))
        .frame(minHeight: 30)
        .accessibilityElement(children: .contain)
    }
}

extension Property where Value == Text {
    public init(_ label: String, _ value: String) {
        self.init(label) { Text(value) }
    }
}
