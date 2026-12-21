import SwiftUI
import SeferBrand

// Menus in groups of related items, the same on every platform (guidelines/interface.md): the divider between groups is drawn by the menu, never
// placed by hand. SwiftUI puts it only between groups that have something in them, so an item that comes and goes (`if canEdit { Button }`)
// never leaves a stray or a doubled line. The web's `DropdownMenuGroups` does the same by hand.

/// One group of a menu's items: a `Section` with no header. A group that is empty for this item leaves no divider.
public struct MenuGroup<Content: View>: View {
    @ViewBuilder var content: Content

    public init(@ViewBuilder content: () -> Content) { self.content = content() }

    public var body: some View { Section { content } }
}

/// A menu's groups, with the icons of their items drawn (a macOS menu shows only titles unless it is told to show them).
///
///     Menu("More") {
///         MenuGroups {
///             MenuGroup { Button("Open", icon: "panel-right") { open() } }
///             MenuGroup { if canEdit { Button("Edit…", icon: "pencil") { edit() } } }
///             MenuGroup { Button("Delete", icon: "trash-2", role: .destructive) { delete() } }
///         }
///     }
public struct MenuGroups<Content: View>: View {
    @ViewBuilder var content: Content

    public init(@ViewBuilder content: () -> Content) { self.content = content() }

    public var body: some View { content.menuIcons() }
}
