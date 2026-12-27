import SwiftUI
import SeferBrand

// The calm look's page about one thing (a project, a client): the work on the left, what the thing is on the right.

/// A title and description over the page's sections, with a side column of properties. Short of room (the pane open), the side column
/// goes under the description.
public struct DetailColumns<Main: View, Side: View>: View {
    var title: String
    var description: String?
    @ViewBuilder var main: Main
    @ViewBuilder var side: Side
    @State private var width: CGFloat = 0
    @Environment(\.brandTheme) private var theme

    public init(title: String, description: String? = nil, @ViewBuilder main: () -> Main, @ViewBuilder side: () -> Side) {
        self.title = title
        self.description = description
        self.main = main()
        self.side = side()
    }

    public var body: some View {
        let beside = width >= 700
        ScrollView {
            HStack(alignment: .top, spacing: 26) {
                VStack(alignment: .leading, spacing: 0) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text(title).font(BrandFont.sized(24, .title, weight: .semibold)).tracking(-0.4).foregroundStyle(theme.foreground)
                            .accessibilityAddTraits(.isHeader)
                        if let description, !description.trimmingCharacters(in: .whitespaces).isEmpty {
                            Text(description).font(BrandFont.sized(14)).foregroundStyle(theme.mutedForeground).textSelection(.enabled)
                        }
                        if !beside { VStack(alignment: .leading, spacing: 0) { side }.padding(.top, 8) }
                    }
                    .padding(.horizontal, 24).padding(.bottom, 24)
                    main
                }
                .padding(.leading, 12)
                .frame(maxWidth: .infinity, alignment: .leading)
                if beside { VStack(alignment: .leading, spacing: 0) { side }.frame(width: 220).padding(.trailing, 24) }
            }
            .padding(.trailing, beside ? 0 : 12)
            .padding(.vertical, 28)
        }
        .onGeometryChange(for: CGFloat.self) { $0.size.width } action: { width = $0 }
    }
}
