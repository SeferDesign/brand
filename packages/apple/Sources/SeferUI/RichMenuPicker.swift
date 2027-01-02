import SwiftUI
import SeferBrand

/// The radius of a list that floats over the page (the Mac's dropdown, the iPhone's sheet): a row's, plus the gap around the rows, so the
/// panel's corners and the highlight inside it are concentric.
public enum DropdownShape {
    public static let rowRadius: CGFloat = BrandLayout.radiusSmall
    public static let gap: CGFloat = 4
    public static var panelRadius: CGFloat { rowRadius + gap }
}

/// A field to pick one of several things, where each row can carry a mark (a source's logo, a client's color, an icon) and a
/// second piece of text, and the closed field shows the choice's mark in full color. It opens a list (a dropdown on the Mac, a sheet on the iPhone and iPad), as the web package's
/// `RichSelect` does, and a long list (clients, projects, tasks) gets a search field: type to narrow it, arrows to move, Return to
/// choose. Use it where a plain `Picker` would lose the marks.
public struct RichMenuPicker<Value: Hashable>: View {
    public enum Mark {
        case none
        /// "pm", "github", "clickup", "linear", "jira" or "bitbucket".
        case source(String)
        case color(Color?)
        case symbol(String, Color? = nil)
        /// An app's own logo from the asset catalog ("AppRex", "AppZed"...).
        case app(String)
        /// An account's picture (its source's logo while it loads, or when it has none).
        case avatar(String?, fallback: String)
    }

    public struct Option {
        public var value: Value
        public var title: String
        public var detail: String?
        public var mark: Mark = .none
        /// What the closed field says when this is the choice, if not its title ("Me" for "Me (rob)": the list has the full name).
        public var closedTitle: String?

        public init(_ value: Value, _ title: String, detail: String? = nil, mark: Mark = .none, closedTitle: String? = nil) {
            self.value = value
            self.title = title
            self.detail = detail
            self.mark = mark
            self.closedTitle = closedTitle
        }
    }

    /// The chosen values: one for a single choice, any number with `multiple`.
    @Binding private var selected: [Value]
    /// Several can be chosen: a row ticks or unticks its value and the list stays open.
    public var multiple: Bool
    /// What the closed field says when more than one is chosen.
    public var summary: ([Option]) -> String
    /// The value that means "no filter" in a row of filters: while it is chosen the field shrinks to the mark of that choice alone (no title, no
    /// arrow), and opens into the full field once something else is. `label` names the field for VoiceOver and the tooltip ("Client").
    public var collapsedAt: Value?
    public var label: String?
    public var options: [Option]
    public var placeholder: String
    /// A list this long (or longer) gets a search field; four choices or fewer are just the rows.
    public var searchFrom: Int
    /// A field that is rarely changed: small grey text with no box until the pointer is over it.
    public var quiet: Bool
    /// A digit that opens the list with ⌘ held (⌘1, ⌘2 and ⌘3 for a form's first three fields). Mac only, and not while the field is disabled.
    public var shortcut: KeyEquivalent?

    @Environment(\.brandTheme) private var theme
    @Environment(\.isEnabled) private var enabled
    @State private var open = false
    private var startsOpen = false
    private var onClose: (() -> Void)?

    /// Opens the list as soon as the field appears when `startsOpen` (a filter just added from a `FilterMenu`), and says when it closes.
    public func opening(_ startsOpen: Bool, onClose: @escaping () -> Void) -> Self {
        var copy = self
        copy.startsOpen = startsOpen
        copy.onClose = onClose
        return copy
    }

    public init(selection: Binding<Value>, collapsedAt: Value? = nil, label: String? = nil, options: [Option], placeholder: String = "Choose…", searchFrom: Int = 5, quiet: Bool = false, shortcut: KeyEquivalent? = nil) {
        _selected = Binding(get: { [selection.wrappedValue] }, set: { if let value = $0.first { selection.wrappedValue = value } })
        multiple = false
        summary = { "\($0.count) selected" }
        self.collapsedAt = collapsedAt
        self.label = label
        self.options = options
        self.placeholder = placeholder
        self.searchFrom = searchFrom
        self.quiet = quiet
        self.shortcut = shortcut
    }

    /// Several can be chosen, and none is "no filter": the field says the one chosen, or `summary` of them.
    public init(selections: Binding<[Value]>, label: String? = nil, options: [Option], placeholder: String = "Choose…", searchFrom: Int = 5, quiet: Bool = false, shortcut: KeyEquivalent? = nil,
                summary: @escaping ([Option]) -> String = { "\($0.count) selected" }) {
        _selected = selections
        multiple = true
        self.summary = summary
        collapsedAt = nil
        self.label = label
        self.options = options
        self.placeholder = placeholder
        self.searchFrom = searchFrom
        self.quiet = quiet
        self.shortcut = shortcut
    }

    private var picked: [Option] { options.filter { selected.contains($0.value) } }
    private var chosen: Option? { picked.count == 1 ? picked[0] : nil }
    private var collapsed: Bool { !multiple && collapsedAt != nil && collapsedAt == selected.first && chosen != nil }
    /// The closed field's words, or nil while nothing is chosen.
    private var closedText: String? { chosen.map { $0.closedTitle ?? $0.title } ?? (picked.isEmpty ? nil : summary(picked)) }

    /// The tooltip of a field with a shortcut: "Client ⌘1" (the placeholder names the field when there is no label).
    private var shortcutHint: String {
        #if os(macOS)
        if let shortcut { return "\(label ?? placeholder) ⌘\(shortcut.character)" }
        #endif
        return ""
    }

    @ViewBuilder fileprivate static func markView(_ mark: Mark, theme: BrandTheme) -> some View {
        switch mark {
        case .none: EmptyView()
        case .source(let source): SourceLogo(source: source)
        case .color(let color): Circle().fill(color ?? theme.subtleForeground).frame(width: 9, height: 9)
        case .symbol(let name, let tint): Lucide(name, size: 14).foregroundStyle(tint ?? theme.mutedForeground)
        case .app(let asset): Image(asset).resizable().scaledToFit().frame(width: 14, height: 14)
        case .avatar(let url, let fallback):
            AsyncImage(url: url.flatMap(URL.init(string:))) { phase in
                if let image = phase.image { image.resizable().scaledToFill() } else { SourceLogo(source: fallback) }
            }
            .frame(width: 14, height: 14).clipShape(Circle())
        }
    }

    private var field: some View {
        Button { open = true } label: {
            HStack(spacing: 6) {
                if let chosen {
                    Self.markView(chosen.mark, theme: theme)
                    if !collapsed { Text(chosen.closedTitle ?? chosen.title).lineLimit(1) }
                    if let detail = chosen.detail, !quiet, !collapsed { Text(detail).font(BrandFont.small).foregroundStyle(theme.mutedForeground).lineLimit(1) }
                } else if let closedText {
                    Text(closedText).lineLimit(1)
                } else {
                    Text(placeholder).foregroundStyle(theme.mutedForeground).lineLimit(1)
                }
                if !collapsed { Lucide("chevron-down", size: 12).foregroundStyle(theme.subtleForeground) }
            }
            .font(quiet ? BrandFont.small : BrandFont.body)
            .foregroundStyle(quiet ? theme.mutedForeground : theme.foreground)
            .padding(.horizontal, 8)
            .frame(minHeight: 24)
            .contentShape(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
        }
    }

    public var body: some View {
        field
        .buttonStyle(FieldStyle(quiet: quiet))
        .softFocus()
        .opacity(enabled ? 1 : 0.4)
        .accessibilityLabel(label ?? chosen?.title ?? placeholder)
        .accessibilityValue(multiple && !picked.isEmpty ? picked.map(\.title).joined(separator: ", ") : chosen?.title ?? placeholder)
        .help(collapsed ? (label ?? chosen?.title ?? "") : shortcutHint)
        .accessibilityHint("Opens a list to choose from")
        // A moment after it appears, once the field has a place for the list to drop from.
        .task { if startsOpen { try? await Task.sleep(for: .milliseconds(50)); open = true } }
        .onChange(of: open) { if !open { onClose?() } }
        #if os(macOS)
        .background {
            if let shortcut {
                Button("") { open = true }.keyboardShortcut(shortcut, modifiers: .command)
                    .opacity(0).frame(width: 0, height: 0).allowsHitTesting(false).accessibilityHidden(true)
            }
        }
        #endif
        .picking(isPresented: $open) {
            Chooser(options: options, selection: selected, searchable: options.count >= searchFrom) { value in
                guard multiple else {
                    selected = [value]
                    open = false
                    return
                }
                if selected.contains(value) { selected.removeAll { $0 == value } } else { selected.append(value) }
            }
            .softFocus()
            #if !os(macOS)
            // On the iPhone and iPad a sheet, as in Linear: tall when there is a search field (the keyboard takes half of it), else as high as its rows.
            .presentationDetents(options.count >= searchFrom ? [.large] : [.medium, .large])
            .presentationDragIndicator(.visible)
            .presentationCornerRadius(DropdownShape.panelRadius)
            #endif
        }
    }

    /// The closed field: a hairline box that lights up under the pointer, like the quiet buttons.
    private struct FieldStyle: ButtonStyle {
        var quiet = false

        func makeBody(configuration: Configuration) -> some View {
            Lit(configuration: configuration, quiet: quiet)
        }

        private struct Lit: View {
            var configuration: ButtonStyleConfiguration
            var quiet: Bool
            @Environment(\.brandTheme) private var theme
            @Environment(\.isFocused) private var focused
            @State private var hovering = false

            var body: some View {
                configuration.label
                    .background(configuration.isPressed || hovering || focused ? theme.selected : quiet ? .clear : theme.hover, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
                    .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall).strokeBorder(quiet && !hovering && !focused ? .clear : theme.divider, lineWidth: 1))
                    .onHover { hovering = $0 }
            }
        }
    }

    /// The list in the popover: an optional search field over the rows. The first match is lit as you type, so Return chooses it.
    struct Chooser: View {
        var options: [Option]
        var selection: [Value]
        var searchable: Bool
        var choose: (Value) -> Void
        @State private var query = ""
        @State private var lit = 0
        @FocusState private var searching: Bool
        /// A list with no search field takes the keyboard itself, so the arrows and Return work on its rows.
        @FocusState private var listFocused: Bool
        @Environment(\.brandTheme) private var theme
        /// The Mac's dropdown is as high as its rows, up to a limit; the iPhone's and iPad's is a sheet, so the list takes what it has, under
        /// room for the drag indicator.
        #if os(macOS)
        private static var listHeight: CGFloat { 300 }
        private static var searchTop: CGFloat { 9 }
        #else
        private static var listHeight: CGFloat { .infinity }
        private static var searchTop: CGFloat { 26 }
        #endif

        private var shown: [Option] {
            let text = query.trimmingCharacters(in: .whitespaces)
            if text.isEmpty { return options }
            return options.filter { $0.title.localizedStandardContains(text) || ($0.detail?.localizedStandardContains(text) ?? false) }
        }

        private func move(_ step: Int, _ proxy: ScrollViewProxy) {
            guard !shown.isEmpty else { return }
            lit = min(max(lit + step, 0), shown.count - 1)
            proxy.scrollTo(lit)
        }

        private func chooseLit() {
            if shown.indices.contains(lit) { choose(shown[lit].value) }
        }

        var body: some View {
            ScrollViewReader { proxy in
                VStack(spacing: 0) {
                    if searchable {
                        HStack(spacing: 6) {
                            Lucide("search", size: 13).foregroundStyle(theme.subtleForeground)
                            TextField("Search", text: $query)
                                .textFieldStyle(.plain).font(BrandFont.input).labelsHidden()
                                .focused($searching)
                                .autocorrectionDisabled().textInputAutocapitalizationNever()
                                .onSubmit { chooseLit() }
                                .onKeyPress(.downArrow) { move(1, proxy); return .handled }
                                .onKeyPress(.upArrow) { move(-1, proxy); return .handled }
                            if !query.isEmpty {
                                Button { query = "" } label: { Lucide("x", size: 12).foregroundStyle(theme.subtleForeground) }
                                    .buttonStyle(.plain).accessibilityLabel("Clear search")
                            }
                        }
                        .padding(.horizontal, 12).padding(.bottom, 9).padding(.top, Self.searchTop)
                        Hairline()
                    }
                    ScrollView {
                        LazyVStack(alignment: .leading, spacing: 0) {
                            if shown.isEmpty {
                                Text(options.isEmpty ? "Nothing to choose" : "No matches").font(BrandFont.small).foregroundStyle(theme.mutedForeground).padding(8)
                            }
                            ForEach(Array(shown.enumerated()), id: \.offset) { index, option in
                                row(option, index: index).id(index).onHover { if $0 { lit = index } }
                            }
                        }
                        .padding(4)
                    }
                    .frame(maxHeight: Self.listHeight)
                }
                .frame(minWidth: 280, idealWidth: 340)
                .focusable(!searchable)
                .focused($listFocused)
                .focusEffectDisabled()
                .onKeyPress(.downArrow) { move(1, proxy); return .handled }
                .onKeyPress(.upArrow) { move(-1, proxy); return .handled }
                .onKeyPress(.return) { chooseLit(); return .handled }
                .onChange(of: query) { lit = 0 }
                .onAppear {
                    lit = options.firstIndex { selection.contains($0.value) } ?? 0
                    searching = searchable
                    if !searchable {
                        // The panel is made key a moment before its first layout, so ask again once it has settled.
                        for delay in [0.0, 0.05, 0.15] { DispatchQueue.main.asyncAfter(deadline: .now() + delay) { listFocused = true } }
                    }
                    // Show the current choice when it is far down a long list.
                    if lit > 4 { DispatchQueue.main.async { proxy.scrollTo(lit, anchor: .center) } }
                }
            }
        }

        private func row(_ option: Option, index: Int) -> some View {
            let isSelected = selection.contains(option.value)
            return Button { choose(option.value) } label: {
                Row(isSelected: isSelected, lit: index == lit, option: option) { lit = index }
            }
            .buttonStyle(.plain)
            .accessibilityAddTraits(isSelected ? .isSelected : [])
        }
    }

    /// One row of the list. The pointer or the arrow keys light it with a soft rounded fill; so does keyboard focus, in place of the
    /// system's square ring.
    private struct Row: View {
        var isSelected: Bool
        var lit: Bool
        var option: Option
        /// Keyboard focus arrived on this row (Tab): it becomes the lit one, so only one row is ever lit.
        var focusedIn: () -> Void
        private static var height: CGFloat {
            #if os(macOS)
            28
            #else
            44
            #endif
        }
        @Environment(\.brandTheme) private var theme
        @Environment(\.isFocused) private var focused

        var body: some View {
            HStack(spacing: 8) {
                RichMenuPicker.markView(option.mark, theme: theme).frame(minWidth: 14)
                Text(option.title).lineLimit(1)
                Spacer(minLength: 8)
                if let detail = option.detail { Text(detail).font(BrandFont.small).foregroundStyle(theme.mutedForeground).lineLimit(1) }
                Lucide("check", size: 12).foregroundStyle(theme.primary).opacity(isSelected ? 1 : 0)
            }
            .font(BrandFont.body)
            .foregroundStyle(theme.foreground)
            .padding(.horizontal, 8)
            .frame(minHeight: Self.height)
            .background(lit ? theme.selected : .clear, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
            .contentShape(Rectangle())
            .onChange(of: focused) { if focused { focusedIn() } }
        }
    }
}

extension View {
    /// The Mac drops the list down from the field in the app's own panel (`dropdown`, corners to match the rows); the iPhone and iPad
    /// use a sheet at any width. Not a popover: at regular width (iPad, an open iPhone Duo) the system squeezes one into the room
    /// between the field and the keyboard, which can leave only the search box.
    @ViewBuilder public func picking<Content: View>(isPresented: Binding<Bool>, @ViewBuilder content: @escaping () -> Content) -> some View {
        #if os(macOS)
        dropdown(isPresented: isPresented, content: content)
        #else
        sheet(isPresented: isPresented, content: content)
        #endif
    }
}
