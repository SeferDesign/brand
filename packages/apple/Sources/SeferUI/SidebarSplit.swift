#if os(macOS)
import SwiftUI
import SeferBrand

// The Mac window of an app with a sidebar, in the calm look. The web has no window buttons to keep clear of, so it has no twin.

/// The sidebar on the window's chrome and the page beside it, with no line between them and no system toolbar. The window's buttons
/// stay where they are, and the sidebar folds away and back (at once with Reduce Motion). Hiding it is the app's: change
/// `isSidebarHidden`, and pass `PageHeader` its `showSidebar` while it is true.
///
/// The sidebar starts under the window's buttons, so give it no top padding of its own. It lives on while hidden and keeps its place.
/// `page` is a `ContentSheet` (or holds one), which is told the gap to leave before it.
public struct SidebarSplit<Sidebar: View, Page: View>: View {
    var isSidebarHidden: Bool
    var width: CGFloat
    @ViewBuilder var sidebar: Sidebar
    @ViewBuilder var page: Page
    @Environment(\.brandTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    public init(isSidebarHidden: Bool, width: CGFloat = BrandLayout.navWidth, @ViewBuilder sidebar: () -> Sidebar, @ViewBuilder page: () -> Page) {
        self.isSidebarHidden = isSidebarHidden
        self.width = width
        self.sidebar = sidebar()
        self.page = page()
    }

    public var body: some View {
        HStack(spacing: 0) {
            sidebar
                .padding(.top, SidebarMetrics.windowButtonsHeight)
                .frame(width: width)
                // Closes over the sidebar from its leading side, so it slides out under the window's edge at its full width.
                .frame(width: isSidebarHidden ? 0 : width, alignment: .trailing)
                .clipped()
                .opacity(isSidebarHidden ? 0 : 1)
                .disabled(isSidebarHidden)
                .accessibilityHidden(isSidebarHidden)
            page
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .environment(\.brandSheetLeading, isSidebarHidden ? BrandLayout.sheetInset : 0)
        }
        .animation(reduceMotion ? nil : BrandMotion.fold, value: isSidebarHidden)
        .ignoresSafeArea(edges: .top)
        .background(theme.chrome.ignoresSafeArea())
        .background(WindowButtons())
        .toolbar(removing: .title)
        .toolbarBackgroundVisibility(.hidden, for: .windowToolbar)
    }
}
#endif
