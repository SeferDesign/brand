#if os(macOS)
import AppKit
#endif
import SwiftUI
import SeferBrand

// The box you write in: a comment, a message. The web package (`@seferdesign/ui`) has the same `Composer`.

/// Where what is written goes, with its Lucide icon.
public struct ComposerMode: Identifiable, Hashable, Sendable {
    public var id: String
    public var title: String
    public var icon: String

    public init(_ id: String, _ title: String, icon: String) {
        self.id = id
        self.title = title
        self.icon = icon
    }
}

/// A text box with its send button (⌘↩); Return starts a new line. With more than one mode, a menu beside the button chooses one.
public struct Composer: View {
    @Binding var text: String
    var placeholder: String
    var submitLabel: String
    var modes: [ComposerMode]
    @Binding var mode: String
    var busy: Bool
    var submit: () -> Void
    @Environment(\.brandTheme) private var theme
    @FocusState private var focused: Bool

    public init(text: Binding<String>, placeholder: String, submitLabel: String = "Send", modes: [ComposerMode] = [], mode: Binding<String> = .constant(""), busy: Bool = false, submit: @escaping () -> Void) {
        _text = text
        self.placeholder = placeholder
        self.submitLabel = submitLabel
        self.modes = modes
        _mode = mode
        self.busy = busy
        self.submit = submit
    }

    private var ready: Bool { !busy && !text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty }

    public var body: some View {
        VStack(alignment: .trailing, spacing: 4) {
            TextField(placeholder, text: $text, axis: .vertical)
                .textFieldStyle(.plain).lineLimit(2...12)
                .font(BrandFont.input).foregroundStyle(theme.foreground)
                .focused($focused)
                .returnAddsLine()
                .padding(.horizontal, 12).padding(.top, 10)
                .accessibilityLabel(placeholder)
            HStack(spacing: 6) {
                if modes.count > 1 {
                    Menu {
                        ForEach(modes) { item in Button { mode = item.id } label: { Label(item.title, menuIcon: item.icon) } }
                            .menuIcons()
                    } label: {
                        HStack(spacing: 4) {
                            Text((modes.first { $0.id == mode } ?? modes[0]).title).font(BrandFont.sized(12))
                            Lucide("chevron-down", size: 12)
                        }
                        .foregroundStyle(theme.mutedForeground)
                    }
                    .menuStyle(.button).buttonStyle(.plain).menuIndicator(.hidden).fixedSize()
                }
                Button(action: submit) { Lucide("arrow-up", size: 14).frame(width: 16, height: 16) }
                    .buttonStyle(.quiet)
                    .keyboardShortcut(focused ? KeyboardShortcut(.return, modifiers: .command) : nil)
                    .disabled(!ready)
                    .accessibilityLabel(submitLabel)
                    .help("\(submitLabel) (⌘↩)")
            }
            .padding(6)
        }
        .background(theme.background, in: RoundedRectangle(cornerRadius: BrandLayout.radiusMedium))
        .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusMedium).strokeBorder(focused ? theme.primary : theme.divider))
    }
}

public extension View {
    /// Return starts a new line in a `TextField(axis: .vertical)`, as it does on iPhone and iPad. On the Mac it would end the editing
    /// and select everything, so the next key typed replaced the text.
    func returnAddsLine() -> some View {
        #if os(macOS)
        modifier(ReturnAddsLine())
        #else
        self
        #endif
    }
}

#if os(macOS)
private struct ReturnAddsLine: ViewModifier {
    @State private var host = HostWindow()

    func body(content: Content) -> some View {
        content
            .background(HostWindowReader(host: host))
            .onKeyPress(keys: [.return], phases: [.down, .repeat]) { press in
                guard press.modifiers.isDisjoint(with: [.command, .control, .option]),
                      // An input method's Return picks its candidate.
                      let editor = host.view?.window?.firstResponder as? NSTextView, !editor.hasMarkedText() else { return .ignored }
                editor.insertNewlineIgnoringFieldEditor(nil)
                return .handled
            }
    }
}

/// The view that says which window the field is in.
private final class HostWindow {
    weak var view: NSView?
}

private struct HostWindowReader: NSViewRepresentable {
    var host: HostWindow

    func makeNSView(context: Context) -> NSView {
        let view = NSView()
        host.view = view
        return view
    }

    func updateNSView(_ view: NSView, context: Context) {}
}
#endif
