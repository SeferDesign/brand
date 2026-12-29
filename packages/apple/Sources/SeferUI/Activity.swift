import SwiftUI
import SeferBrand

// What has happened to one thing, newest first, one line each. The web package (`@seferdesign/ui`) has the same `ActivityList` and `ActivityItem`.

public struct ActivityList<Content: View>: View {
    @ViewBuilder var content: Content

    public init(@ViewBuilder content: () -> Content) { self.content = content() }

    public var body: some View { VStack(alignment: .leading, spacing: 12) { content } }
}

/// One event: a Lucide icon, what happened, when (already in words) and, under it, anything longer such as a comment's text.
public struct ActivityRow<Detail: View>: View {
    var icon: String
    var text: String
    var time: String
    @ViewBuilder var detail: Detail
    @Environment(\.brandTheme) private var theme

    public init(icon: String, _ text: String, time: String = "", @ViewBuilder detail: () -> Detail) {
        self.icon = icon
        self.text = text
        self.time = time
        self.detail = detail()
    }

    public var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Lucide(icon, size: 14).foregroundStyle(theme.mutedForeground).frame(width: 16).padding(.top, 2).accessibilityHidden(true)
            VStack(alignment: .leading, spacing: 4) {
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text(text).font(BrandFont.sized(13)).foregroundStyle(theme.foreground).frame(maxWidth: .infinity, alignment: .leading)
                    if !time.isEmpty { Text(time).font(BrandFont.sized(12)).foregroundStyle(theme.mutedForeground).fixedSize() }
                }
                detail.font(BrandFont.sized(13)).foregroundStyle(theme.mutedForeground)
            }
        }
    }
}

extension ActivityRow where Detail == EmptyView {
    public init(icon: String, _ text: String, time: String = "") { self.init(icon: icon, text, time: time) { EmptyView() } }
}
