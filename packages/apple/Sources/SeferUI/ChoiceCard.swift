import SwiftUI
import SeferBrand

// The calm look's card for one thing to decide.

/// How a card asking for a decision is drawn: beside a list, or in a sheet.
public struct ChoiceCardStyle {
    public var sheet: Bool
    /// A phone's whole screen: the choices are at the bottom, tall enough for a thumb, and no keys are named.
    public var full: Bool
    /// The app's keys for the choices work (not while something else is over the card).
    public var keys: Bool
    /// Skip, at the end of the quiet row; nil where there is nothing to skip to.
    public var skip: (() -> Void)?

    public init(sheet: Bool = false, full: Bool = false, keys: Bool = true, skip: (() -> Void)? = nil) {
        self.sheet = sheet
        self.full = full
        self.keys = keys
        self.skip = skip
    }

    public var rowHeight: CGFloat { full ? 52 : sheet ? 46 : 40 }
    public var radius: CGFloat { full ? 14 : sheet ? 10 : BrandLayout.radiusMedium }
    public var inset: CGFloat { full ? 20 : sheet ? 32 : 28 }
}

extension EnvironmentValues {
    @Entry public var choiceCard: ChoiceCardStyle?
}

/// One of the quiet words under a card's choices ("Snooze").
public struct ChoiceWord: Identifiable {
    public var title: String
    public var enabled: Bool
    public var help: String?
    public var run: () -> Void
    public var id: String { title }

    public init(_ title: String, enabled: Bool = true, help: String? = nil, run: @escaping () -> Void) {
        self.title = title
        self.enabled = enabled
        self.help = help
        self.run = run
    }
}

/// The card: what it is about, the headline and its choices, then the quiet words. Scrolls only where it is taller than its place.
public struct ChoiceCard<Content: View>: View {
    var style: ChoiceCardStyle
    var context: String?
    /// The task's title, where the headline is an agent's question rather than the title.
    var subject: String?
    var open: (() -> Void)?
    var words: [ChoiceWord]
    @ViewBuilder var content: Content
    @State private var height: CGFloat?
    @State private var room: CGFloat = 0
    @Environment(\.brandTheme) private var theme

    public init(style: ChoiceCardStyle, context: String? = nil, subject: String? = nil, open: (() -> Void)? = nil, words: [ChoiceWord] = [], @ViewBuilder content: () -> Content) {
        self.style = style
        self.context = context
        self.subject = subject
        self.open = open
        self.words = words
        self.content = content()
    }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                VStack(alignment: .leading, spacing: 2) {
                    if let context, !context.isEmpty { Text(context).font(BrandFont.sized(13)).foregroundStyle(theme.mutedForeground) }
                    if let subject {
                        if let open {
                            Button(action: open) { subjectText(subject) }.buttonStyle(.plain).help("Open")
                        } else {
                            subjectText(subject)
                        }
                    }
                }
                VStack(alignment: .leading, spacing: style.full ? 10 : 8) { content }.padding(.top, 22)
                if !words.isEmpty || style.skip != nil {
                    HStack(spacing: 22) {
                        ForEach(words) { word in
                            Button(word.title, action: word.run).buttonStyle(.plain).disabled(!word.enabled).help(word.help ?? word.title)
                        }
                        // Spread across the iPhone, at the start of the line elsewhere.
                        if !style.full { Spacer(minLength: 0) }
                        if let skip = style.skip { Button("Skip", action: skip).buttonStyle(.plain).keyboardShortcut(.rightArrow, modifiers: .command).help("It comes back at the end (⌘→)") }
                    }
                    .font(BrandFont.sized(style.full ? 14 : 13)).foregroundStyle(theme.mutedForeground)
                    .frame(maxWidth: .infinity)
                    .padding(.top, style.sheet ? 28 : 24)
                }
            }
            .padding(.horizontal, style.inset).padding(.top, style.sheet ? 0 : 20).padding(.bottom, 22)
            .frame(maxWidth: .infinity, minHeight: style.full ? room : nil, alignment: .leading)
            .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { height = $0 }
        }
        .scrollBounceBehavior(.basedOnSize)
        .onGeometryChange(for: CGFloat.self) { $0.size.height } action: { room = $0 }
        .frame(maxHeight: style.sheet && !style.full ? height : .infinity)
    }

    private func subjectText(_ text: String) -> some View {
        Text(text).font(BrandFont.sized(14)).foregroundStyle(theme.foreground).multilineTextAlignment(.leading).fixedSize(horizontal: false, vertical: true)
    }
}

/// On a phone's whole screen the choices stand apart from what they answer, at the bottom.
public struct ChoiceGap: View {
    var style: ChoiceCardStyle

    public init(style: ChoiceCardStyle) { self.style = style }

    public var body: some View {
        if style.full { Spacer(minLength: 0) }
    }
}

/// The question, or the title, large.
public struct ChoiceHeadline: View {
    var text: String
    @Environment(\.brandTheme) private var theme

    public init(text: String) { self.text = text }

    public var body: some View {
        Text(text).font(BrandFont.sized(24, .title2, weight: .semibold)).foregroundStyle(theme.foreground).multilineTextAlignment(.leading)
            .fixedSize(horizontal: false, vertical: true).padding(.bottom, 8).accessibilityAddTraits(.isHeader)
    }
}

/// One choice as a full-width row: the first filled in the accent, the rest gray, each with the key that picks it.
public struct ChoiceOption: View {
    var title: String
    var detail: String?
    /// 0 for the first.
    var index: Int
    var style: ChoiceCardStyle
    var enabled = true
    var run: () -> Void
    @Environment(\.brandTheme) private var theme

    public init(title: String, detail: String? = nil, index: Int, style: ChoiceCardStyle, enabled: Bool = true, run: @escaping () -> Void) {
        self.title = title
        self.detail = detail
        self.index = index
        self.style = style
        self.enabled = enabled
        self.run = run
    }

    private var first: Bool { index == 0 }

    public var body: some View {
        Button(action: run) {
            HStack(spacing: 10) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(title).font(BrandFont.sized(14, weight: .medium)).foregroundStyle(first ? theme.primaryForeground : theme.foreground)
                    if let detail, !detail.isEmpty { Text(detail).font(BrandFont.sized(12)).foregroundStyle(first ? theme.primaryForeground.opacity(0.8) : theme.mutedForeground) }
                }
                .multilineTextAlignment(.leading)
                .fixedSize(horizontal: false, vertical: true)
                .frame(maxWidth: .infinity, alignment: style.full ? .center : .leading)
                if index < 9, !style.full {
                    Text(first ? "↩" : "\(index + 1)").font(BrandFont.sized(12)).foregroundStyle(first ? theme.primaryForeground.opacity(0.7) : theme.subtleForeground).accessibilityHidden(true)
                }
            }
            .padding(.horizontal, 14).padding(.vertical, detail == nil ? 0 : 6)
            .frame(maxWidth: .infinity, minHeight: style.rowHeight, alignment: .leading)
            .background(first ? theme.primary : theme.hover, in: RoundedRectangle(cornerRadius: style.radius))
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .disabled(!enabled)
        .opacity(enabled ? 1 : 0.5)
    }

    /// The choice a key picks: ↩ the first, 2 to 9 the rest.
    public static func index(for key: String, count: Int) -> Int? {
        let index = key == "\r" ? 0 : (Int(key).map { $0 - 1 } ?? -1)
        return (0..<count).contains(index) && (key == "\r" || index > 0) ? index : nil
    }
}
