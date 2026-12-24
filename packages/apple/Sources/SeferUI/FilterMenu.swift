import SwiftUI
import SeferBrand

/// The filters of a `FilterBar` behind one "Filter" button: a filter shows as its own chip only once it is set (or while it is being chosen),
/// so an unused row is one button rather than a row of icons. The app keeps which filter is being added, and shows that filter's
/// `RichMenuPicker` with `opening(_:onClose:)`; a toggle that is on shows as its own `OptionChip`. The web's `FilterMenu` does the same.
public struct FilterMenu: View {
    /// One line of the menu: a filter to add, or a toggle to turn on and off (`isOn` ticks it).
    public struct Item: Identifiable {
        public var title: String
        public var icon: String
        public var isOn: Bool
        public var perform: @MainActor () -> Void
        public var id: String { title }

        public init(_ title: String, icon: String, isOn: Bool = false, perform: @escaping @MainActor () -> Void) {
            self.title = title
            self.icon = icon
            self.isOn = isOn
            self.perform = perform
        }
    }

    /// The filters not set yet.
    public var filters: [Item]
    public var toggles: [Item]
    public var title: String
    @State private var hovering = false

    public init(title: String = "Filter", filters: [Item], toggles: [Item] = []) {
        self.title = title
        self.filters = filters
        self.toggles = toggles
    }

    public var body: some View {
        Menu {
            MenuGroups {
                MenuGroup {
                    ForEach(filters) { item in Button(item.title, icon: item.icon) { item.perform() } }
                }
                MenuGroup {
                    ForEach(toggles) { item in Button(item.title, icon: item.isOn ? "check" : item.icon) { item.perform() } }
                }
            }
        } label: {
            OptionChipLabel(title: title, icon: "list-filter", on: false, hovering: hovering)
        }
        .menuStyle(.button).buttonStyle(.plain).menuIndicator(.hidden).fixedSize()
        .onHover { hovering = $0 }
        .accessibilityLabel(title)
    }
}
