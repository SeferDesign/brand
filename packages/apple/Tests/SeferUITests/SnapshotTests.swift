// Pictures of SeferUI's controls, light and dark, for looking at. Off by default:
//
//   BRAND_SNAPSHOTS=/some/folder swift test --filter snapshots
//
// The views are drawn in a window that is never ordered onto the screen (`ImageRenderer` does not draw the controls AppKit backs).
// Lucide icons come from each app's asset catalog, so here they are blank.
#if os(macOS)
import AppKit
import SeferBrand
import SwiftUI
import Testing
@testable import SeferUI

private struct Buttons: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Button("Quiet") {}.buttonStyle(.quiet)
                Button("Prominent") {}.buttonStyle(.prominent)
                Button("Large") {}.buttonStyle(.prominentLarge)
                Button("Cancel") {}.buttonStyle(.cancel)
                Button("Tinted") {}.buttonStyle(.tinted(BrandTheme.base.danger))
                Button("Hover") {}.buttonStyle(.hover)
            }
            HStack {
                WordButton("Add") {}
                WordButton("Save", prominent: true) {}
                HeaderChoice(label: "View", selection: .constant("a"), options: [("a", "List"), ("b", "Board")])
                CalmSegments(selection: .constant(1), options: [(1, "Day"), (2, "Week")])
            }
        }
    }
}

private struct Fields: View {
    @FocusState private var focused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                SearchField(text: .constant(""))
                SearchChip(text: .constant("acme"))
            }
            HStack {
                RichMenuPicker(selection: .constant(1), options: [.init(1, "Acme", mark: .none), .init(2, "Globex")])
                FilterMenu(filters: [.init("Client", icon: "user") {}])
                OptionChip(title: "Late", icon: "clock", on: true) {}
                OptionChip(title: "Mine", icon: "user", on: false) {}
            }
            ColorField(hex: .constant("#3a7bd5"))
            Composer(text: .constant("Ship it"), placeholder: "Comment") {}
            FieldRow("Name") { TextField("Name", text: .constant("Acme")).textFieldStyle(.plain) }
            PaletteField("Search or add", text: .constant(""), focused: $focused, onSubmit: {}) { EmptyView() }
        }
    }
}

private struct Rows: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            SectionHeading("Overdue", detail: "2", isDanger: true)
            VStack(spacing: 0) {
                HStack { Text("A row"); Spacer(); MetaText("Monday", icon: "calendar", isDanger: true) }.lineRow()
                HStack { Text("A selected row"); Spacer(); MetaText("Acme") }.lineRow(isSelected: true)
            }
            HStack {
                Chip("Sam", color: .blue, detail: "today")
                Chip("Alex", onRemove: {})
                SourceLogo(source: "github")
                SourceLogo(source: "jira")
            }
            Hairline()
            Properties {
                Property("Status", "Active")
                Property("Owner", "Sam")
            }
            Facts {
                Fact("Open", value: "12")
                Fact("Late", value: "2")
            }
            ActivityList { ActivityRow(icon: "check", "Sam closed it", time: "2 h") }
            ProgressBar(value: 0.6, marker: 0.8)
            StepProgressBar("Installing…", fraction: 0.4)
            ToastCard(Toast(.success, "Saved", action: ("Undo", {})), dismiss: {})
        }
    }
}

private struct Surfaces: View {
    private let style = ChoiceCardStyle()

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ChoiceCard(style: style, context: "Acme", subject: "Invoice", words: [ChoiceWord("Skip") {}]) {
                ChoiceHeadline(text: "Send it today?")
                ChoiceGap(style: style)
                ChoiceOption(title: "Send", detail: "To the client", index: 0, style: style) {}
                ChoiceOption(title: "Wait", index: 1, style: style) {}
            }
            VStack(alignment: .leading) {
                PaletteSectionTitle("Views")
                PaletteRow("Today", trailing: "3", verb: "Open", selected: true) { Color.clear.frame(width: 16, height: 16) }
                PaletteRow("Inbox", subtitle: "Unsorted", number: 2) { Color.clear.frame(width: 16, height: 16) }
            }
            .padding(.vertical, 8)
            .floatingCard()
            Text("Raised card").padding().frame(maxWidth: .infinity, alignment: .leading).raisedCard()
        }
    }
}

private struct Shell: View {
    var body: some View {
        SidebarSplit(isSidebarHidden: false) {
            SidebarList {
                SidebarSearch {}
                SidebarSection("Work") {
                    SidebarRow("Today", icon: "house", isSelected: true, count: 3) {}
                    SidebarRow("Inbox", icon: "inbox", count: 12, isCountQuiet: true) {}
                    SidebarRow("Saved view", icon: "list") {}
                }
                SidebarStatusLine("Update available", icon: "download", tone: .attention)
            }
        } page: {
            ContentSheet {
                VStack(alignment: .leading, spacing: 8) {
                    PageHeader {
                        Text("Today").font(.headline)
                    } centre: {
                        EmptyView()
                    } trailing: {
                        WordButton("Add") {}
                    }
                    SectionHeading("Later")
                    Text("A row").lineRow()
                    Spacer()
                }
            }
        }
        .frame(height: 420)
    }
}

/// `view` as a PNG, in a window placed far off every display and never shown.
@MainActor private func png(_ view: some View, width: CGFloat, dark: Bool) throws -> Data {
    let theme = BrandTheme.base
    let host = NSHostingView(rootView: view.padding(16).frame(width: width).background(theme.background).foregroundStyle(theme.foreground))
    host.appearance = NSAppearance(named: dark ? .darkAqua : .aqua)
    let size = host.fittingSize
    let window = NSWindow(contentRect: NSRect(origin: NSPoint(x: -20000, y: -20000), size: size), styleMask: .borderless, backing: .buffered, defer: true)
    window.appearance = host.appearance
    window.contentView = host
    host.layoutSubtreeIfNeeded()
    RunLoop.main.run(until: Date(timeIntervalSinceNow: 0.3))
    let bitmap = try #require(host.bitmapImageRepForCachingDisplay(in: host.bounds))
    host.cacheDisplay(in: host.bounds, to: bitmap)
    return try #require(bitmap.representation(using: .png, properties: [:]))
}

@MainActor @Test(.enabled(if: ProcessInfo.processInfo.environment["BRAND_SNAPSHOTS"] != nil))
func snapshots() throws {
    let folder = URL(filePath: ProcessInfo.processInfo.environment["BRAND_SNAPSHOTS"]!, directoryHint: .isDirectory)
    try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    // No Dock icon, and nothing takes the focus.
    NSApplication.shared.setActivationPolicy(.prohibited)
    let sheets: [(String, CGFloat, AnyView)] = [
        ("buttons", 560, AnyView(Buttons())), ("fields", 520, AnyView(Fields())), ("rows", 520, AnyView(Rows())),
        ("surfaces", 520, AnyView(Surfaces())), ("shell", 900, AnyView(Shell())),
    ]
    for (name, width, view) in sheets {
        for dark in [false, true] {
            try png(view, width: width, dark: dark).write(to: folder.appending(path: "\(name)-\(dark ? "dark" : "light").png"))
        }
    }
}
#endif
