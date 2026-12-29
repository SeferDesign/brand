#if os(macOS)
import SwiftUI
import SeferBrand

// The Mac's sidebar while it is hidden: a strip of icons under the window's buttons (`SidebarSplit`'s `rail`). The web's `Sidebar`
// collapses on its own.

/// The strip: a button that shows the sidebar, then the app's `SidebarRailButton`s, which scroll in a short window, and `footer` held
/// at the bottom (a warning).
public struct SidebarRail<Content: View, Footer: View>: View {
    var showSidebar: () -> Void
    @ViewBuilder var content: Content
    @ViewBuilder var footer: Footer

    public init(showSidebar: @escaping () -> Void, @ViewBuilder content: () -> Content, @ViewBuilder footer: () -> Footer) {
        self.showSidebar = showSidebar
        self.content = content()
        self.footer = footer()
    }

    public var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(spacing: 4) {
                    SidebarRailButton("Show sidebar", icon: "panel-left", help: "Show sidebar (⌘B)", action: showSidebar)
                    content
                }
                .frame(maxWidth: .infinity)
            }
            .scrollIndicators(.never)
            // A button's name shows beside the strip, over the page: clipped above and below only.
            .scrollClipDisabled()
            .mask { Rectangle().padding(.horizontal, -400) }
            footer.padding(.top, 8).padding(.bottom, 12)
        }
    }
}

/// The space between two groups of a rail's buttons.
public struct SidebarRailGap: View {
    public init() {}

    public var body: some View { Color.clear.frame(height: 10) }
}

/// One icon in a `SidebarRail`. Its name shows beside it as soon as the pointer is on it: an icon alone does not say where it goes.
public struct SidebarRailButton<Icon: View>: View {
    var label: String
    var help: String?
    var isSelected: Bool
    var action: () -> Void
    @ViewBuilder var icon: Icon
    @Environment(\.brandTheme) private var theme
    @State private var hovering = false

    /// `label` names the button, to VoiceOver too; `help` is what shows beside it when that says more. A button whose mark is not a
    /// Lucide icon (a project's color) passes its own as `icon`.
    public init(_ label: String, help: String? = nil, isSelected: Bool = false, action: @escaping () -> Void, @ViewBuilder icon: () -> Icon) {
        self.label = label
        self.help = help
        self.isSelected = isSelected
        self.action = action
        self.icon = icon()
    }

    public var body: some View {
        let shape = RoundedRectangle(cornerRadius: BrandLayout.radiusMedium)
        Button(action: action) {
            icon.frame(width: 34, height: 32)
                .background(isSelected ? theme.selected : .clear, in: shape)
                // The fill stays inside the button, so no two buttons' fills meet.
                .hoverFill(radius: BrandLayout.radiusMedium)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .focusable(false)
        .onHover { hovering = $0 }
        .overlay(alignment: .leading) {
            if hovering {
                Text(help ?? label).font(BrandFont.small).foregroundStyle(theme.background).fixedSize()
                    .padding(.horizontal, 8).padding(.vertical, 5)
                    .background(theme.foreground, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
                    .offset(x: 42)
                    .allowsHitTesting(false)
                    .accessibilityHidden(true)
            }
        }
        .accessibilityLabel(label)
        .accessibilityAddTraits(isSelected ? .isSelected : [])
    }
}

extension SidebarRailButton where Icon == SidebarRailIcon {
    /// A page: its Lucide icon, greyed with `isQuiet`, and a `count` at its corner, said as `countLabel`.
    public init(_ title: String, icon: String, help: String? = nil, isSelected: Bool = false, isQuiet: Bool = false, count: Int = 0, countLabel: String? = nil,
                action: @escaping () -> Void) {
        self.init(count > 0 ? "\(title), \(countLabel ?? "\(count)")" : title, help: help, isSelected: isSelected, action: action) {
            SidebarRailIcon(icon, isSelected: isSelected, isQuiet: isQuiet, count: count)
        }
    }
}

/// A rail button's Lucide icon, with its count.
public struct SidebarRailIcon: View {
    var name: String
    var isSelected: Bool
    var isQuiet: Bool
    var count: Int
    @Environment(\.brandTheme) private var theme

    public init(_ name: String, isSelected: Bool = false, isQuiet: Bool = false, count: Int = 0) {
        self.name = name
        self.isSelected = isSelected
        self.isQuiet = isQuiet
        self.count = count
    }

    public var body: some View {
        SidebarRowIcon(name, isSelected: isSelected, isQuiet: isQuiet)
            .overlay(alignment: .topTrailing) {
                if count > 0 { Text("\(count)").font(BrandFont.sized(9)).monospacedDigit().foregroundStyle(theme.mutedForeground).fixedSize().offset(x: 9, y: -6) }
            }
    }
}
#endif
