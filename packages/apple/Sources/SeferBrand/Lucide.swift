import SwiftUI
#if os(macOS)
import AppKit
#else
import UIKit
#endif

/// A Lucide icon: the set every Sefer Design Co. app draws, never an SF Symbol. The package carries no icons: each icon is an image set
/// called "lucide-<name>" in the app's own asset catalog (build it from lucide-static), and this draws it in the
/// current foreground style, like a symbol. `name` is the icon's Lucide name ("calendar-check").
public nonisolated struct Lucide: View {
    public var name: String
    public var size: CGFloat

    public init(_ name: String, size: CGFloat = Lucide.defaultSize) {
        self.name = name
        self.size = size
    }

    public var body: some View {
        Image(Self.asset(name)).renderingMode(.template).resizable().scaledToFit().frame(width: size, height: size)
    }

    /// The asset's name, for the places that take an image name instead of a view.
    public static func asset(_ name: String) -> String { "lucide-\(name)" }
}

extension Label where Title == Text, Icon == Lucide {
    /// A title with a Lucide icon beside it, in the place of `Label(_:systemImage:)`.
    public init(_ title: String, icon name: String) {
        self.init { Text(title) } icon: { Lucide(name) }
    }
}

/// A menu item takes its icon as a plain image: macOS draws only an `Image` beside a menu item's title, never a view that wraps one
/// (as `Lucide` does), so the icon would go missing.
extension Label where Title == Text, Icon == Image {
    public init(_ title: String, menuIcon name: String) {
        #if os(macOS)
        self.init { Text(title) } icon: { Image(nsImage: Lucide.menuImage(name)) }
        #else
        self.init { Text(title) } icon: { Image(Lucide.asset(name)) }
        #endif
    }
}

extension View {
    /// Draws the icons of a menu's items. A menu shows only titles unless it is told to show the icons too.
    ///
    /// On the Mac it also clears the tint (`brandTheme` sets one for the whole app): under any tint a menu gets its icons as fixed pictures
    /// rather than templates, which are black in dark mode.
    public func menuIcons() -> some View {
        #if os(macOS)
        labelStyle(.titleAndIcon).tint(nil)
        #else
        labelStyle(.titleAndIcon)
        #endif
    }
}

extension Button where Label == SwiftUI.Label<Text, Image> {
    /// A button with a Lucide icon beside its title: what every item of a menu is.
    public init(_ title: String, icon: String, role: ButtonRole? = nil, action: @escaping () -> Void) {
        self.init(role: role, action: action) { SwiftUI.Label(title, menuIcon: icon) }
    }
}

#if os(macOS)
extension Lucide {
    /// The icon as an `NSImage` a menu can draw, as a template so the menu uses the text's color. An image with a drawing handler is
    /// drawn at the screen's own scale each time, so the vector stays sharp.
    public static func menuImage(_ name: String, side: CGFloat = 16) -> NSImage {
        let source = NSImage(named: asset(name)) ?? NSImage()
        let image = NSImage(size: NSSize(width: side, height: side), flipped: false) { rect in
            source.draw(in: rect)
            return true
        }
        image.isTemplate = true
        return image
    }
}
#else
extension Lucide {
    /// The icon drawn at a tab bar's size. A tab takes its image at the image's own size, and the catalog's icons are 16 pt, which leaves
    /// the Liquid Glass tab bar's icons small.
    public static func tabImage(_ name: String, size: CGFloat = 25) -> UIImage {
        let source = UIImage(named: asset(name)) ?? UIImage()
        let image = UIGraphicsImageRenderer(size: CGSize(width: size, height: size)).image { _ in
            source.draw(in: CGRect(x: 0, y: 0, width: size, height: size))
        }
        return image.withRenderingMode(.alwaysTemplate)
    }
}
#endif
