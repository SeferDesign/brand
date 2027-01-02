import SwiftUI
import SeferBrand
#if os(macOS)
import AppKit
#else
import UIKit
#endif

/// Picks a color: a row of swatches, "none", any color from the system picker, or a hex code typed or pasted. `hex` is "#rrggbb",
/// or "" for none. The same as the web package's `ColorPicker`; every color field in an app uses it, never a bare text box.
public struct ColorField: View {
    @Binding var hex: String
    @State private var draft = ""
    @Environment(\.brandTheme) private var theme

    public init(hex: Binding<String>) { _hex = hex }

    private var current: String? { HexColor.normalize(hex) }

    public var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            FlowLayout(spacing: 8) {
                swatch(name: "No color", selected: current == nil) { set("") } content: {
                    Circle().fill(theme.background)
                    Lucide("ban", size: 14).foregroundStyle(theme.mutedForeground)
                }
                ForEach(HexColor.palette, id: \.value) { color in
                    swatch(name: color.name, selected: current == color.value) { set(color.value) } content: {
                        Circle().fill(Color(hex: color.value) ?? .clear)
                        if current == color.value { Lucide("check", size: 14).foregroundStyle(theme.scrimForeground) }
                    }
                }
            }
            HStack(spacing: 10) {
                Circle().fill(Color(hex: current) ?? theme.background).frame(width: 22, height: 22).overlay(Circle().strokeBorder(theme.divider))
                TextField("Hex color", text: $draft, prompt: Text("#3a7bd5"))
                    .labelsHidden().textFieldStyle(.roundedBorder).font(BrandFont.input.monospaced()).frame(width: 110)
                    .autocorrectionDisabled()
                    .onChange(of: draft) { _, text in
                        if text.trimmingCharacters(in: .whitespaces).isEmpty { hex = "" } else if let value = HexColor.normalize(text) { hex = value }
                    }
                ColorPicker("Any color", selection: custom, supportsOpacity: false).labelsHidden().help("Any color")
                if !draft.trimmingCharacters(in: .whitespaces).isEmpty, current == nil {
                    Text("Use a hex color like #3a7bd5").font(BrandFont.small).foregroundStyle(theme.danger)
                }
            }
        }
        .onAppear { draft = hex }
        .onChange(of: hex) { _, value in if HexColor.normalize(draft) != HexColor.normalize(value) || value.isEmpty && !draft.isEmpty { draft = value } }
    }

    private func set(_ value: String) {
        hex = value
        draft = value
    }

    /// The system picker's color, read and written as hex.
    private var custom: Binding<Color> {
        // brand-allow: with none chosen the system picker starts at a blue; it is a color to be picked (data), not a role.
        Binding(get: { Color(hex: current) ?? Color(hex: "#3a7bd5") ?? .blue }, set: { color in if let value = Self.hex(of: color) { set(value) } })
    }

    private func swatch(name: String, selected: Bool, action: @escaping () -> Void, @ViewBuilder content: () -> some View) -> some View {
        Button(action: action) {
            ZStack(content: content)
                .frame(width: 26, height: 26)
                .overlay(Circle().strokeBorder(theme.divider))
                .padding(3)
                .overlay { if selected { Circle().strokeBorder(theme.foreground, lineWidth: 2) } }
                .contentShape(Circle())
        }
        .buttonStyle(.plain)
        .help(name)
        .accessibilityLabel(name)
        .accessibilityAddTraits(selected ? .isSelected : [])
    }

    private static func hex(of color: Color) -> String? {
        #if os(macOS)
        guard let converted = NSColor(color).usingColorSpace(.sRGB) else { return nil }
        return HexColor.hex(red: converted.redComponent, green: converted.greenComponent, blue: converted.blueComponent)
        #else
        var red: CGFloat = 0, green: CGFloat = 0, blue: CGFloat = 0, alpha: CGFloat = 0
        guard UIColor(color).getRed(&red, green: &green, blue: &blue, alpha: &alpha) else { return nil }
        return HexColor.hex(red: red, green: green, blue: blue)
        #endif
    }
}
