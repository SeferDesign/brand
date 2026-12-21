import SwiftUI
import SeferBrand
#if os(macOS)
import AppKit
#else
import UIKit
#endif

/// A source's own logo, for a rich picker or a menu: GitHub's mark follows the text color, ClickUp's, Linear's, Jira's and Bitbucket's keep their
/// brand colors; "pm" is a checklist, and anything else a plain file icon. Like the Lucide icons, the logos are not carried by the package: the
/// app's asset catalog holds the image sets `LogoGitHub`, `LogoClickUp`, `LogoLinear`, `LogoJira` and `LogoBitbucket` (GitHub's as a template image).
/// The web package's `SourceLogo` is the twin.
public struct SourceLogo: View {
    public var source: String
    public var size: CGFloat
    @Environment(\.brandTheme) private var theme

    public init(source: String, size: CGFloat = 14) {
        self.source = source
        self.size = size
    }

    public var body: some View {
        switch source {
        case "github": Image("LogoGitHub").resizable().scaledToFit().frame(width: size, height: size).foregroundStyle(theme.foreground).accessibilityLabel("GitHub")
        case "clickup": Image("LogoClickUp").resizable().scaledToFit().frame(width: size, height: size).accessibilityLabel("ClickUp")
        case "linear": Image("LogoLinear").resizable().scaledToFit().frame(width: size, height: size).accessibilityLabel("Linear")
        case "jira": Image("LogoJira").resizable().scaledToFit().frame(width: size, height: size).accessibilityLabel("Jira")
        case "bitbucket": Image("LogoBitbucket").resizable().scaledToFit().frame(width: size, height: size).accessibilityLabel("Bitbucket")
        case "pm": Lucide("list-todo", size: size - 1).foregroundStyle(theme.mutedForeground).accessibilityLabel("pm")
        default: Lucide("file-text", size: size - 2).foregroundStyle(theme.mutedForeground)
        }
    }
}

extension Label where Title == Text, Icon == Image {
    /// "Open in GitHub" and the like in a menu: the source's own logo (GitHub's follows the text color, the others keep their brand
    /// colors), or a plain icon for a source without one. A menu draws an image at its own size, so the logo is drawn at 16 pt first.
    public init(_ title: String, source: String) {
        let asset = ["github": "LogoGitHub", "clickup": "LogoClickUp", "linear": "LogoLinear", "jira": "LogoJira", "bitbucket": "LogoBitbucket"][source]
        guard let asset else { self.init(title, menuIcon: source == "pm" ? "list-todo" : "file-text"); return }
        let side: CGFloat = 16
        #if os(macOS)
        let image = (NSImage(named: asset)?.copy() as? NSImage) ?? NSImage()
        image.size = NSSize(width: side, height: side)
        self.init { Text(title) } icon: { Image(nsImage: image) }
        #else
        let source = UIImage(named: asset) ?? UIImage()
        let drawn = UIGraphicsImageRenderer(size: CGSize(width: side, height: side)).image { _ in source.draw(in: CGRect(x: 0, y: 0, width: side, height: side)) }
        self.init { Text(title) } icon: { Image(uiImage: asset == "LogoGitHub" ? drawn.withRenderingMode(.alwaysTemplate) : drawn.withRenderingMode(.alwaysOriginal)) }
        #endif
    }
}
