#if os(macOS)
import AppKit
import SwiftUI
import SeferBrand

// The Mac's page header for the calm look: drawn at the top of the page's sheet in place of the system toolbar.

/// The title row: the leading end, a control centred between the ends, and the trailing end. A drag on it moves the window. It is in
/// the middle of its room, a `sheetInset` under the line of the window's buttons.
///
/// With the app's sidebar away, `SidebarSplit`'s `rail` keeps the window's buttons off the sheet and brings the sidebar back. Without a
/// rail pass `showSidebar`: a button that brings it back comes first, clear of the window's buttons, and the row moves up in line with them.
/// A window with no sidebar, whose buttons lie beside the header all the time, passes `besideWindowButtons`.
///
/// A header with too many actions would cut its title off: pass `compactBelow`, and narrower than that its `WordButton`s show their
/// icons alone. The width is the room the three groups share, so what the padding and the sidebar button take is already off.
public struct PageHeader<Leading: View, Centre: View, Trailing: View>: View {
    var showSidebar: (() -> Void)?
    var compactBelow: CGFloat
    var besideWindowButtons: Bool
    @State private var width: CGFloat = .infinity
    @Environment(\.brandCalm) private var calm
    @Environment(\.brandHeaderWidth) private var headerWidth
    @ViewBuilder var leading: Leading
    @ViewBuilder var centre: Centre
    @ViewBuilder var trailing: Trailing

    public init(showSidebar: (() -> Void)? = nil, compactBelow: CGFloat = 0, besideWindowButtons: Bool = false, @ViewBuilder leading: () -> Leading, @ViewBuilder centre: () -> Centre, @ViewBuilder trailing: () -> Trailing) {
        self.showSidebar = showSidebar
        self.compactBelow = compactBelow
        self.besideWindowButtons = besideWindowButtons
        self.leading = leading()
        self.centre = centre()
        self.trailing = trailing()
    }

    /// The "Show sidebar" button and the space after it.
    private static var sidebarButton: CGFloat { 44 }

    public var body: some View {
        let beside = showSidebar != nil || besideWindowButtons
        HeaderLayout {
            HStack(spacing: 18) {
                if let showSidebar {
                    Button(action: showSidebar) { HeaderIcon("panel-left") }
                        .buttonStyle(.hoverIcon).help("Show sidebar (⌘B)").accessibilityLabel("Show sidebar")
                }
                leading
            }
            HStack(spacing: 0) { centre }
            HStack(spacing: 14) { trailing }.environment(\.headerCompact, width - (showSidebar == nil ? 0 : Self.sidebarButton) < compactBelow)
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
        // Clear of the window's buttons where they lie over the sheet's corner.
        // In the calm look the row stops at the page's column, so its title and controls line up with the rows under it.
        .frame(maxWidth: calm ? headerWidth : .infinity)
        .padding(.leading, beside ? 80 : 24).padding(.trailing, 24)
        .frame(maxWidth: .infinity)
        .frame(height: PageHeaderMetrics.height)
        // The sheet starts a margin down from the window's top. The row is that much under the window's buttons, so the title has as
        // much room over it as under, unless the buttons are beside it: then it is in line with them.
        .padding(.top, beside ? 0 : BrandLayout.sheetInset).padding(.bottom, beside ? BrandLayout.sheetInset : 0)
        .background { Color.clear.contentShape(Rectangle()).gesture(WindowDragGesture()).allowsWindowActivationEvents(true) }
        .overlay(alignment: .bottom) { if calm { Hairline() } }
        .preference(key: HasPageHeader.self, value: true)
    }
}

public nonisolated enum PageHeaderMetrics {
    public static let height: CGFloat = 52
}

extension View {
    /// A header row the app draws itself (a pane's, a side column's), in line with `PageHeader`. Inside an inset of a sheet that
    /// itself starts a margin down from the window's top, give it `PageHeaderMetrics.height` alone.
    public func headerRow() -> some View { frame(height: PageHeaderMetrics.height).padding(.top, BrandLayout.sheetInset) }
}

/// Whether the page has drawn its header: a pushed page still loading (or that could not) has none, and needs a way back.
public struct HasPageHeader: PreferenceKey {
    public static var defaultValue: Bool { false }
    public static func reduce(value: inout Bool, nextValue: () -> Bool) { value = value || nextValue() }
}

/// The leading end, the centre and the trailing end. The centre is in the middle while there is room, and moves aside before an end is
/// cut short. Short of room for all three, the leading end (the title) gives way.
private struct HeaderLayout: Layout {
    private let gap: CGFloat = 18

    func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
        CGSize(width: proposal.replacingUnspecifiedDimensions().width, height: subviews.map { $0.sizeThatFits(.unspecified).height }.max() ?? 0)
    }

    func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
        let leading = subviews[0].sizeThatFits(.unspecified).width
        let centre = subviews[1].sizeThatFits(.unspecified).width
        let trailing = min(subviews[2].sizeThatFits(.unspecified).width, bounds.width)
        let trailingStart = bounds.maxX - trailing
        let centreStart = max(min(bounds.midX - centre / 2, trailingStart - gap - centre), min(bounds.minX + leading + gap, trailingStart - gap - centre))
        let leadingEnd = (centre > 0 ? centreStart : trailingStart) - gap
        subviews[0].place(at: CGPoint(x: bounds.minX, y: bounds.midY), anchor: .leading, proposal: ProposedViewSize(width: max(leadingEnd - bounds.minX, 0), height: bounds.height))
        subviews[1].place(at: CGPoint(x: centreStart, y: bounds.midY), anchor: .leading, proposal: .unspecified)
        subviews[2].place(at: CGPoint(x: trailingStart, y: bounds.midY), anchor: .leading, proposal: ProposedViewSize(width: trailing, height: bounds.height))
    }
}

/// A header's muted icon.
public struct HeaderIcon: View {
    var name: String
    @Environment(\.brandTheme) private var theme

    public init(_ name: String) { self.name = name }

    public var body: some View { Lucide(name, size: 16).foregroundStyle(theme.mutedForeground).frame(width: 26, height: 26).contentShape(Rectangle()) }
}

extension EnvironmentValues {
    /// Whether the header is short of room: its `WordButton`s show their icons alone. `PageHeader` sets it from `compactBelow`.
    @Entry public var headerCompact = false
}

/// An action as words and an icon, with no box: in a header, or at the end of a row.
public struct WordButton: View {
    var title: String
    var icon: String?
    var short: String?
    var prominent: Bool
    var action: () -> Void
    @Environment(\.brandTheme) private var theme
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.headerCompact) private var compact

    /// `prominent` is the page's main action, in the accent. `short` stays beside the icon in a narrow header (a count, a number);
    /// without an icon the title stays.
    public init(_ title: String, icon: String? = nil, short: String? = nil, prominent: Bool = false, action: @escaping () -> Void) {
        self.title = title
        self.icon = icon
        self.short = short
        self.prominent = prominent
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: 6) {
                if let icon { Lucide(icon, size: 15) }
                if !compact || icon == nil { Text(title) } else if let short { Text(short) }
            }
            .font(BrandFont.sized(14, weight: prominent ? .medium : .regular))
            .foregroundStyle(prominent ? theme.primary : theme.mutedForeground)
            .fixedSize()
        }
        .buttonStyle(.hover)
        .help(title)
        .accessibilityLabel(title)
        .opacity(isEnabled ? 1 : 0.5)
    }
}

/// The chevron before a title, back to the page this one was reached from.
public struct HeaderBackButton: View {
    var label: String?
    var action: () -> Void
    @Environment(\.brandTheme) private var theme

    public init(label: String? = nil, action: @escaping () -> Void) {
        self.label = label
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            HStack(spacing: 14) {
                Lucide("chevron-left", size: 16)
                if let label { Text(label).font(BrandFont.sized(14)).lineLimit(1) }
            }
            .foregroundStyle(theme.mutedForeground).frame(minHeight: 26).contentShape(Rectangle())
        }
        .buttonStyle(.plain).keyboardShortcut("[", modifiers: .command).help("Back (⌘[)").accessibilityLabel("Back")
    }
}

/// A header icon that opens a menu. `on` colors it: something in the menu is set (a filter).
public struct HeaderMenu<Items: View>: View {
    var icon: String
    var label: String
    var on: Bool
    @ViewBuilder var items: Items
    @Environment(\.brandTheme) private var theme

    public init(icon: String, label: String, on: Bool = false, @ViewBuilder items: () -> Items) {
        self.icon = icon
        self.label = label
        self.on = on
        self.items = items()
    }

    public var body: some View {
        Menu { items.menuIcons() } label: { Lucide(icon, size: 16).foregroundStyle(on ? theme.primary : theme.mutedForeground).frame(width: 26, height: 26).contentShape(Rectangle()) }
            .menuStyle(.button).buttonStyle(.hoverIcon).menuIndicator(.hidden).fixedSize()
            .accessibilityLabel(label).help(label)
    }
}

/// A header's choice said as a word ("Active"), opening the others.
public struct HeaderChoice: View {
    var label: String
    @Binding var selection: String
    var options: [(value: String, title: String)]
    @Environment(\.brandTheme) private var theme

    public init(label: String, selection: Binding<String>, options: [(value: String, title: String)]) {
        self.label = label
        _selection = selection
        self.options = options
    }

    public var body: some View {
        let current = options.first { $0.value == selection }?.title ?? selection
        Menu {
            Picker(label, selection: $selection) {
                ForEach(options, id: \.value) { Text($0.title).tag($0.value) }
            }
            .pickerStyle(.inline).labelsHidden()
        } label: {
            HStack(spacing: 6) { Text(current); Lucide("chevron-down", size: 13) }.font(BrandFont.sized(14)).foregroundStyle(theme.mutedForeground).contentShape(Rectangle())
        }
        .menuStyle(.button).buttonStyle(.plain).menuIndicator(.hidden).fixedSize()
        .accessibilityLabel("\(label): \(current)").help(label)
    }
}

/// The Mac window's buttons, without a system toolbar. An empty toolbar makes the title bar tall enough to hold them; it has no items,
/// which would take clicks meant for the header under it. They sit where the Mac puts them, and stay there with the sidebar
/// open or away. `SidebarSplit` brings them; a window without one adds this itself. `drop` is how far under the title bar's own line
/// (26 pt from the top) to set them, for a window whose top row is something else.
public struct WindowButtons: NSViewRepresentable {
    var drop: CGFloat

    public init(drop: CGFloat = 0) { self.drop = drop }

    public func makeNSView(context: Context) -> Placer { Placer() }
    public func updateNSView(_ view: Placer, context: Context) {
        view.drop = drop
        view.place()
    }

    public final class Placer: NSView {
        var drop: CGFloat = 0
        private var observer: CFRunLoopObserver?

        public override func viewDidMoveToWindow() {
            super.viewDidMoveToWindow()
            if let observer { CFRunLoopRemoveObserver(CFRunLoopGetMain(), observer, .commonModes) }
            observer = nil
            guard let window else { return }
            window.toolbar = NSToolbar(identifier: "brand.empty")
            window.toolbarStyle = .unified
            window.titleVisibility = .hidden
            window.titlebarAppearsTransparent = true
            // AppKit puts the buttons back whenever it lays the title bar out again, and says nothing about it. So they are placed
            // as each turn of the run loop ends, just before it is drawn (Core Animation's own observer is at order 2000000).
            observer = CFRunLoopObserverCreateWithHandler(nil, CFRunLoopActivity.beforeWaiting.rawValue, true, 1_999_000) { [weak self] _, _ in
                MainActor.assumeIsolated { self?.place() }
            }
            CFRunLoopAddObserver(CFRunLoopGetMain(), observer, .commonModes)
            place()
        }

        func place() {
            guard let window else { return }
            // No safe area under the title bar. With one, a page's scroll view stretches up over the header and takes its clicks.
            if let content = window.contentView {
                let bar = content.frame.height - window.contentLayoutRect.height
                if content.additionalSafeAreaInsets.top != -bar { content.additionalSafeAreaInsets = NSEdgeInsets(top: -bar, left: 0, bottom: 0, right: 0) }
            }
            guard !window.styleMask.contains(.fullScreen) else { return }
            for kind in [NSWindow.ButtonType.closeButton, .miniaturizeButton, .zoomButton] {
                guard let button = window.standardWindowButton(kind), let bar = button.superview else { continue }
                // Their middle, from the top of the window.
                let middle = 26 + drop
                let y = (bar.isFlipped ? middle - button.frame.height / 2 : bar.bounds.height - middle - button.frame.height / 2).rounded()
                if button.frame.origin.y != y { button.setFrameOrigin(NSPoint(x: button.frame.origin.x, y: y)) }
            }
        }
    }
}
#endif
