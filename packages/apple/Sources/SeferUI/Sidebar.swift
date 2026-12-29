import SwiftUI
import SeferBrand

// The sidebar of every Apple app, drawn the same way: a list of named sections of rows. A section's name starts where its rows' icons do.
// The web package (`@seferdesign/ui`) has the twin: Sidebar, SidebarSection.

/// The sizes the sidebar's rows and section names share, so the two cannot drift apart.
public nonisolated enum SidebarMetrics {
    /// The strip a Mac sidebar leaves when it is hidden (`SidebarRail`), wide enough for the window's buttons.
    public static let railWidth: CGFloat = 80
    /// The room a Mac sidebar leaves at its top for the window's buttons.
    static let windowButtonsHeight: CGFloat = 49
    /// The list's own margin from the sidebar's edges.
    public static let listPadding: CGFloat = 8
    /// The calm look's margin and row height.
    public static let calmPadding: CGFloat = 10
    public static let calmRowHeight: CGFloat = 30
    /// Between a row's edge and the column its icon is centered in.
    public static let rowPadding: CGFloat = 10
    public static let iconColumn: CGFloat = 20
    public static let iconSize: CGFloat = 16 * BrandFont.scale
    /// A section's name starts at its rows' icons: the row's padding and the space beside the icon in its column.
    public static let labelInset: CGFloat = rowPadding + (iconColumn - iconSize) / 2
}

/// The scrolling part of a sidebar: `SidebarRow`s and `SidebarSection`s.
public struct SidebarList<Content: View>: View {
    @ViewBuilder var content: Content
    @Environment(\.brandCalm) private var calm

    public init(@ViewBuilder content: () -> Content) {
        self.content = content()
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: calm ? 0 : 2) { content }
                .padding(.horizontal, calm ? SidebarMetrics.calmPadding : SidebarMetrics.listPadding)
                .padding(.top, calm ? 0 : SidebarMetrics.listPadding)
        }
    }
}

/// A section's name and its rows. With `onToggle` the name is a button that folds the section away (and brings it back); the app keeps
/// `isFolded`, so it can save it with the person.
public struct SidebarSection<Content: View>: View {
    var title: String
    var isFolded: Bool
    var onToggle: (() -> Void)?
    @ViewBuilder var content: Content
    @Environment(\.brandTheme) private var theme
    @Environment(\.brandCalm) private var calm

    public init(_ title: String, isFolded: Bool = false, onToggle: (() -> Void)? = nil, @ViewBuilder content: () -> Content) {
        self.title = title
        self.isFolded = isFolded
        self.onToggle = onToggle
        self.content = content()
    }

    private var label: some View {
        HStack(spacing: 4) {
            Text(title).font(calm ? BrandFont.sized(11.5, .caption, weight: .medium) : BrandFont.small.weight(.medium))
            if onToggle != nil { Lucide(isFolded ? "chevron-right" : "chevron-down", size: 10 * BrandFont.scale) }
            Spacer(minLength: 0)
        }
        .foregroundStyle(theme.subtleForeground)
        .padding(.horizontal, calm ? SidebarMetrics.rowPadding : SidebarMetrics.labelInset).padding(.top, calm ? 20 : 16).padding(.bottom, calm ? 6 : 3)
        .contentShape(Rectangle())
    }

    public var body: some View {
        if let onToggle {
            Button(action: onToggle) { label }
                .buttonStyle(.plain)
                .accessibilityLabel("\(title), \(isFolded ? "hidden" : "shown")")
                .accessibilityHint(isFolded ? "Shows the pages" : "Hides the pages")
                .accessibilityAddTraits(.isHeader)
        } else {
            label.accessibilityAddTraits(.isHeader)
        }
        if !isFolded || onToggle == nil { content }
    }
}

/// One page in the sidebar: its Lucide icon and name, filled when it is the page open and lit under the pointer when it is not.
/// `isQuiet` greys a page with nothing in it (it still opens); `count` is a red badge (a plain grey number with `isCountQuiet`), said as
/// `countLabel`. `subtitle` is a second line. A row whose mark is not a Lucide icon (a status) passes its own as `icon`.
public struct SidebarRow<Icon: View>: View {
    var label: SidebarRowLabel<Icon>
    var action: () -> Void
    @Environment(\.brandCalm) private var calm

    public init(_ title: String, subtitle: String? = nil, isSelected: Bool = false, isQuiet: Bool = false, count: Int = 0, isCountQuiet: Bool = false, countLabel: String? = nil,
                action: @escaping () -> Void, @ViewBuilder icon: () -> Icon) {
        label = SidebarRowLabel(title, subtitle: subtitle, isSelected: isSelected, isQuiet: isQuiet, count: count, isCountQuiet: isCountQuiet, countLabel: countLabel, icon: icon)
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            label
                .padding(.horizontal, SidebarMetrics.rowPadding)
                .padding(.vertical, label.subtitle == nil ? 0 : 4)
                .frame(minHeight: calm ? SidebarMetrics.calmRowHeight : BrandLayout.touchHeight)
                .contentShape(Rectangle())
        }
        .buttonStyle(SidebarRowStyle(isSelected: label.isSelected))
        .accessibilityAddTraits(label.isSelected ? .isSelected : [])
    }
}

extension SidebarRow where Icon == SidebarRowIcon {
    public init(_ title: String, icon: String, subtitle: String? = nil, isSelected: Bool = false, isQuiet: Bool = false, count: Int = 0, isCountQuiet: Bool = false, countLabel: String? = nil,
                action: @escaping () -> Void) {
        self.init(title, subtitle: subtitle, isSelected: isSelected, isQuiet: isQuiet, count: count, isCountQuiet: isCountQuiet, countLabel: countLabel, action: action) {
            SidebarRowIcon(icon, isSelected: isSelected, isQuiet: isQuiet)
        }
    }
}

/// A row's Lucide icon, in the color the row's state gives it.
public struct SidebarRowIcon: View {
    var name: String
    var isSelected: Bool
    var isQuiet: Bool
    @Environment(\.brandTheme) private var theme
    @Environment(\.backgroundProminence) private var prominence
    @Environment(\.brandCalm) private var calm

    public init(_ name: String, isSelected: Bool = false, isQuiet: Bool = false) {
        self.name = name
        self.isSelected = isSelected
        self.isQuiet = isQuiet
    }

    private var ink: Color {
        if calm { return isSelected ? theme.primary : theme.mutedForeground.opacity(isQuiet ? 0.6 : 1) }
        return isSelected ? theme.foreground : theme.subtleForeground.opacity(isQuiet ? 0.6 : 1)
    }

    public var body: some View {
        Lucide(name, size: calm ? 15 * BrandFont.scale : SidebarMetrics.iconSize)
            .foregroundStyle(sidebarInk(ink, on: prominence))
    }
}

/// In place of an icon, for a row that hangs under the one above (a saved view under its page): a line as tall as the row and the gap
/// to the next, so the lines of neighboring rows join.
public struct SidebarGuide: View {
    @Environment(\.brandTheme) private var theme
    @Environment(\.brandCalm) private var calm

    public init() {}

    public var body: some View {
        theme.border.frame(width: 1, height: calm ? SidebarMetrics.calmRowHeight : BrandLayout.touchHeight + 2)
    }
}

/// A row's color, or the system's own where a Mac's `List` has filled the selected row with the accent: only that stays readable there.
private func sidebarInk(_ color: Color, on prominence: BackgroundProminence) -> AnyShapeStyle {
    #if os(macOS)
    if prominence == .increased { return AnyShapeStyle(.primary) }
    #endif
    return AnyShapeStyle(color)
}

/// What a sidebar row draws, without the button: for a sidebar that must stay a system `List` (a `NavigationLink` that pushes on the iPhone,
/// swipe to delete). `SidebarRow` is this in a button.
public struct SidebarRowLabel<Icon: View>: View {
    var title: String
    var subtitle: String?
    var isSelected: Bool
    var isQuiet: Bool
    var count: Int
    var isCountQuiet: Bool
    var countLabel: String?
    @ViewBuilder var icon: Icon
    @Environment(\.brandTheme) private var theme
    @Environment(\.backgroundProminence) private var prominence
    @Environment(\.brandCalm) private var calm

    public init(_ title: String, subtitle: String? = nil, isSelected: Bool = false, isQuiet: Bool = false, count: Int = 0, isCountQuiet: Bool = false, countLabel: String? = nil,
                @ViewBuilder icon: () -> Icon) {
        self.title = title
        self.subtitle = subtitle
        self.isSelected = isSelected
        self.isQuiet = isQuiet
        self.count = count
        self.isCountQuiet = isCountQuiet
        self.countLabel = countLabel
        self.icon = icon()
    }

    public var body: some View {
        HStack(spacing: calm ? 9 : 10) {
            icon.frame(width: calm ? 15 : SidebarMetrics.iconColumn)
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(BrandFont.sized(calm ? 13 : 13.5, weight: isSelected ? .medium : .regular))
                    .foregroundStyle(sidebarInk(isSelected || (calm && !isQuiet) ? theme.foreground : isQuiet ? theme.subtleForeground : theme.mutedForeground, on: prominence))
                    .lineLimit(1).minimumScaleFactor(0.8)
                if let subtitle { Text(subtitle).font(BrandFont.tiny).foregroundStyle(sidebarInk(theme.mutedForeground, on: prominence)).lineLimit(1) }
            }
            Spacer(minLength: 4)
            if count > 0 {
                Text("\(count)").font(BrandFont.sized(11, .caption, weight: isCountQuiet ? .regular : .medium)).monospacedDigit()
                    .foregroundStyle(isCountQuiet ? sidebarInk(theme.subtleForeground, on: prominence) : AnyShapeStyle(.white))
                    .padding(.horizontal, 5).padding(.vertical, 1).background(isCountQuiet ? .clear : theme.danger, in: Capsule())
                    .accessibilityLabel(countLabel ?? "\(count)")
            }
        }
    }
}

private struct SidebarRowStyle: ButtonStyle {
    var isSelected: Bool

    func makeBody(configuration: Configuration) -> some View {
        Lit(configuration: configuration, isSelected: isSelected)
    }

    private struct Lit: View {
        var configuration: ButtonStyleConfiguration
        var isSelected: Bool
        @Environment(\.brandTheme) private var theme
        @Environment(\.brandCalm) private var calm
        @State private var hovering = false

        var body: some View {
            configuration.label
                .background(isSelected || configuration.isPressed ? theme.selected : hovering ? theme.hover : .clear, in: RoundedRectangle(cornerRadius: calm ? BrandLayout.radiusMedium : BrandLayout.radiusSmall))
                .onHover { hovering = $0 }
        }
    }
}

/// The search field at the top of a sidebar. It only looks like a field: pressing it runs `action`, which opens the app's search.
public struct SidebarSearch: View {
    var shortcut: String?
    var action: () -> Void
    @Environment(\.brandTheme) private var theme
    @Environment(\.brandCalm) private var calm
    @State private var hovering = false

    public init(shortcut: String? = "⌘K", action: @escaping () -> Void) {
        self.shortcut = shortcut
        self.action = action
    }

    public var body: some View {
        let shape = RoundedRectangle(cornerRadius: BrandLayout.radiusMedium)
        Button(action: action) {
            HStack(spacing: calm ? 9 : 6) {
                Lucide("search", size: (calm ? 15 : 12) * BrandFont.scale)
                Text("Search").font(BrandFont.small)
                Spacer(minLength: 4)
                if let shortcut { Text(shortcut).font(BrandFont.tiny).foregroundStyle(theme.subtleForeground) }
            }
            .foregroundStyle(theme.mutedForeground)
            .padding(.horizontal, SidebarMetrics.rowPadding)
            .frame(minHeight: calm ? SidebarMetrics.calmRowHeight : BrandLayout.touchHeight)
            .background(calm ? theme.selected : theme.background, in: shape)
            .overlay { shape.fill(hovering ? theme.hover : .clear) }
            .overlay { shape.strokeBorder(calm ? .clear : theme.divider) }
            .contentShape(shape)
            .onHover { hovering = $0 }
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Search")
    }
}

/// A small line at the foot of the sidebar: a status with a Lucide icon (a release number, the last sync). With `action` it is a
/// button, lit under the pointer; `isBusy` turns the icon into a spinner and stops the button.
public struct SidebarStatusLine: View {
    /// `quiet` for what only informs, `muted` for what can be acted on, `attention` for what is waiting to be, `success` for what just went
    /// well and `danger` for what failed.
    public enum Tone: Sendable { case quiet, muted, attention, success, danger }

    var text: String
    var icon: String
    var tone: Tone
    var isBusy: Bool
    var trailingIcon: String?
    var lines: Int
    var action: (() -> Void)?
    @Environment(\.brandTheme) private var theme
    @State private var hovering = false

    public init(_ text: String, icon: String, tone: Tone = .quiet, isBusy: Bool = false, trailingIcon: String? = nil, lines: Int = 1, action: (() -> Void)? = nil) {
        self.text = text
        self.icon = icon
        self.tone = tone
        self.isBusy = isBusy
        self.trailingIcon = trailingIcon
        self.lines = lines
        self.action = action
    }

    private var color: Color {
        switch tone {
        case .quiet: theme.subtleForeground
        case .muted: theme.mutedForeground
        case .attention: theme.inProgress
        case .success: theme.success
        case .danger: theme.danger
        }
    }

    private var label: some View {
        HStack(alignment: lines > 1 ? .top : .center, spacing: 6) {
            Group {
                if isBusy { ProgressView().controlSize(.mini).scaleEffect(0.8) } else { Lucide(icon, size: 10 * BrandFont.scale) }
            }
            .frame(width: 10 * BrandFont.scale)
            Text(text).font(BrandFont.tiny).lineLimit(lines).truncationMode(.middle).multilineTextAlignment(.leading)
                .fixedSize(horizontal: false, vertical: lines > 1)
            Spacer(minLength: 0)
            if let trailingIcon, !isBusy { Lucide(trailingIcon, size: 10 * BrandFont.scale).foregroundStyle(theme.subtleForeground) }
        }
        .foregroundStyle(color)
        .padding(.horizontal, SidebarMetrics.rowPadding).padding(.vertical, 4)
        .contentShape(Rectangle())
    }

    public var body: some View {
        if let action {
            Button(action: action) { label }
                .buttonStyle(.plain)
                .background(hovering ? theme.hover : .clear, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
                .onHover { hovering = $0 }
                .disabled(isBusy)
        } else {
            label.accessibilityElement(children: .combine)
        }
    }
}
