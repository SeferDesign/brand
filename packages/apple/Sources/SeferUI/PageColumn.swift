import SwiftUI
import SeferBrand

// The calm look's one column (guidelines/calm.md), its section heading and a form's line. The web package (`@seferdesign/ui`) has the same:
// the column is `ContentSheet`'s, then `ListSection` and `FieldRow`.

extension View {
    /// Stops at the page's column and centres in the room there is. `inset` is what the rows inside keep from their own edges, so their text
    /// starts where the header's title does. Put it on a scroll view's content, not the scroll view.
    public func pageColumn(_ width: CGFloat = BrandLayout.pageWidth, inset: CGFloat = BrandLayout.rowInset) -> some View {
        frame(maxWidth: width + inset * 2).frame(maxWidth: .infinity)
    }
}

extension View {
    /// The column for a scroll view: its content stops at `width` and centres, and the whole width still scrolls. `inset` as in `pageColumn`.
    public func scrollColumn(_ width: CGFloat = BrandLayout.pageWidth, inset: CGFloat = BrandLayout.rowInset) -> some View {
        modifier(ScrollColumn(width: width + inset * 2))
    }
}

private struct ScrollColumn: ViewModifier {
    var width: CGFloat
    @State private var room: CGFloat = 0

    func body(content: Content) -> some View {
        content.contentMargins(.horizontal, max((room - width) / 2, 0), for: .scrollContent)
            .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { room = $0 }
    }
}

/// The heading over a group of rows: small and quiet, its action at the far end. `isDanger` is for what is late. `count` is how many
/// rows, `icon` a Lucide name before the title, and `tint` colors both for a state the title also says.
public struct SectionHeading<Accessory: View>: View {
    var title: String
    var detail: String?
    var isDanger: Bool
    var count: Int?
    var tint: Color?
    var icon: String?
    var inset: CGFloat
    @ViewBuilder var accessory: Accessory
    @Environment(\.brandTheme) private var theme

    public init(_ title: String, detail: String? = nil, isDanger: Bool = false, count: Int? = nil, tint: Color? = nil, icon: String? = nil,
                inset: CGFloat = BrandLayout.rowInset, @ViewBuilder accessory: () -> Accessory) {
        self.title = title
        self.detail = detail
        self.isDanger = isDanger
        self.count = count
        self.tint = tint
        self.icon = icon
        self.inset = inset
        self.accessory = accessory()
    }

    public var body: some View {
        let color = tint ?? (isDanger ? theme.danger : theme.mutedForeground)
        HStack(spacing: 8) {
            HStack(spacing: 8) {
                if let icon { Lucide(icon, size: 13 * BrandFont.scale).foregroundStyle(color).accessibilityHidden(true) }
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text(title).font(BrandFont.sized(12.5, weight: .semibold)).foregroundStyle(color)
                    if let detail { Text(detail).font(BrandFont.detail).foregroundStyle(theme.mutedForeground) }
                    if let count { Text("\(count)").font(BrandFont.detail).foregroundStyle(theme.subtleForeground) }
                }
            }
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(.isHeader)
            Spacer(minLength: 8)
            accessory
        }
        .frame(minHeight: 28)
        .padding(.horizontal, inset)
    }
}

extension SectionHeading where Accessory == EmptyView {
    public init(_ title: String, detail: String? = nil, isDanger: Bool = false, count: Int? = nil, tint: Color? = nil, icon: String? = nil,
                inset: CGFloat = BrandLayout.rowInset) {
        self.init(title, detail: detail, isDanger: isDanger, count: count, tint: tint, icon: icon, inset: inset) { EmptyView() }
    }
}

/// One field of a form as a line: its name, its control, a hairline under them. No box around it. Stack them with no spacing in a column
/// no wider than `BrandLayout.formWidth`.
public struct FieldRow<Content: View>: View {
    var label: String
    var labelWidth: CGFloat
    @ViewBuilder var content: Content
    @Environment(\.brandTheme) private var theme

    public init(_ label: String, labelWidth: CGFloat = 108, @ViewBuilder content: () -> Content) {
        self.label = label
        self.labelWidth = labelWidth
        self.content = content()
    }

    public var body: some View {
        HStack(spacing: 12) {
            Text(label).foregroundStyle(theme.mutedForeground).frame(width: labelWidth * BrandFont.scale, alignment: .leading)
            HStack(spacing: 8) { content }.foregroundStyle(theme.foreground).frame(maxWidth: .infinity, alignment: .leading)
        }
        .font(BrandFont.sized(14))
        .padding(.vertical, 4)
        .frame(minHeight: 40)
        .overlay(alignment: .bottom) { Hairline() }
        .accessibilityElement(children: .contain)
    }
}

extension EnvironmentValues {
    /// The column `PageHeader` keeps to in the calm look.
    @Entry public var brandHeaderWidth: CGFloat = BrandLayout.pageWidth
}
