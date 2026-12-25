import SwiftUI
import SeferBrand

// What every list in a Sefer app answers to, beyond a click: the arrow keys, buttons on the row under the pointer, and things dropped
// on it. The web package (`@seferdesign/ui`) has the twins: `useListKeys`, `hover-actions` and `drop-target`.

/// The arithmetic of moving a selection through a list.
public nonisolated enum ListSelection {
    /// The id `by` steps from `current`, stopping at the ends. With nothing selected (or a row that has gone) the first press takes the
    /// first row going down and the last going up.
    public static func moved<ID: Equatable>(_ current: ID?, in ids: [ID], by: Int) -> ID? {
        guard !ids.isEmpty else { return nil }
        guard let current, let index = ids.firstIndex(of: current) else { return by > 0 ? ids.first : ids.last }
        return ids[min(max(index + by, 0), ids.count - 1)]
    }
}

private struct ListKeys<ID: Hashable>: ViewModifier {
    var ids: [ID]
    @Binding var selection: ID?
    var open: (ID) -> Void
    var keys: [KeyEquivalent: (ID) -> Void]
    @FocusState private var focused: Bool

    func body(content: Content) -> some View {
        ScrollViewReader { proxy in
            content
                .focusable()
                .focused($focused)
                .focusEffectDisabled()
                .defaultFocus($focused, true)
                .onKeyPress(keys: [.upArrow, .downArrow], phases: [.down, .repeat]) { press in
                    guard press.modifiers.isDisjoint(with: [.command, .option, .control]) else { return .ignored }
                    selection = ListSelection.moved(selection, in: ids, by: press.key == .downArrow ? 1 : -1)
                    if let selection { proxy.scrollTo(selection) }
                    return .handled
                }
                .onKeyPress(phases: .down) { press in
                    // A shortcut with ⌘, ⌥ or ⌃ belongs to the menus.
                    guard press.modifiers.isDisjoint(with: [.command, .option, .control]) else { return .ignored }
                    if press.key == .escape, selection != nil { selection = nil; return .handled }
                    guard let selected = selection, ids.contains(selected) else { return .ignored }
                    if press.key == .return { open(selected); return .handled }
                    if let act = keys[press.key] { act(selected); return .handled }
                    return .ignored
                }
                .onChange(of: selection) { _, new in if new != nil { focused = true } }
        }
    }
}

private struct HoverActions<Actions: View>: ViewModifier {
    var actions: Actions
    @Environment(\.brandTheme) private var theme
    @State private var hovering = false

    func body(content: Content) -> some View {
        content
            .overlay(alignment: .trailing) {
                if hovering {
                    HStack(spacing: 4) { actions }
                        .padding(.leading, 32).padding(.trailing, 12)
                        .frame(maxHeight: .infinity)
                        // What was under them fades out, so the two never read as one.
                        .background(LinearGradient(stops: [.init(color: theme.background.opacity(0), location: 0), .init(color: theme.background, location: 0.25)],
                                                   startPoint: .leading, endPoint: .trailing))
                }
            }
            .onHover { hovering = $0 }
    }
}

private struct DropTarget<Item: Transferable>: ViewModifier {
    var type: Item.Type
    var action: ([Item]) -> Bool
    @Environment(\.brandTheme) private var theme
    @State private var targeted = false

    func body(content: Content) -> some View {
        content
            .overlay {
                if targeted {
                    RoundedRectangle(cornerRadius: BrandLayout.radiusSmall).strokeBorder(theme.primary, lineWidth: 2).allowsHitTesting(false)
                }
            }
            .dropDestination(for: type) { items, _ in action(items) } isTargeted: { targeted = $0 }
    }
}

extension View {
    /// ↑ and ↓ move `selection` through `ids` (scrolling to it, so give each row `.id`), Return opens it, Escape clears it, and each
    /// of `keys` acts on it. Put it on the scrolling list; mark the selected row with `.listSelected`.
    public func listKeys<ID: Hashable>(_ ids: [ID], selection: Binding<ID?>, keys: [KeyEquivalent: (ID) -> Void] = [:], open: @escaping (ID) -> Void) -> some View {
        modifier(ListKeys(ids: ids, selection: selection, open: open, keys: keys))
    }

    /// Fills the row the keyboard is on.
    public func listSelected(_ selected: Bool) -> some View {
        modifier(ListSelected(selected: selected))
    }

    /// Buttons at the row's right edge while the pointer is on it. A touch screen has no pointer: give the same actions a swipe or a menu.
    public func hoverActions<Actions: View>(@ViewBuilder _ actions: () -> Actions) -> some View {
        modifier(HoverActions(actions: actions()))
    }

    /// Takes a drop of `type`, outlined while one is over it.
    public func dropTarget<Item: Transferable>(for type: Item.Type, action: @escaping ([Item]) -> Bool) -> some View {
        modifier(DropTarget(type: type, action: action))
    }
}

private struct ListSelected: ViewModifier {
    var selected: Bool
    @Environment(\.brandTheme) private var theme

    func body(content: Content) -> some View {
        content
            .background(selected ? theme.selected : .clear)
            .accessibilityAddTraits(selected ? .isSelected : [])
    }
}
