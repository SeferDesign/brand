import SwiftUI
import SeferBrand

/// Light | Dark | System, with a small preview of Light and Dark under it, so the choice can be judged before it is made. The web
/// package's `ThemeSwitch` is the twin. `selection` is "light", "dark" or "system"; the app keeps it and applies it.
///
/// It is two rows, not a stack: put it in a `Form`'s `Section` or a `VStack`.
public struct ThemeSwitch: View {
    @Binding var selection: String
    var label: String

    public init(selection: Binding<String>, label: String = "Theme") {
        _selection = selection
        self.label = label
    }

    public var body: some View {
        Picker(label, selection: $selection) {
            Text("Light").tag("light")
            Text("Dark").tag("dark")
            Text("System").tag("system")
        }
        .pickerStyle(.segmented)
        HStack(spacing: 12) {
            ForEach([ColorScheme.light, .dark], id: \.self) { scheme in
                ThemeSample(scheme, chosen: selection == (scheme == .dark ? "dark" : "light") || !["light", "dark"].contains(selection))
            }
            Spacer(minLength: 0)
        }
        .accessibilityHidden(true)
    }
}

/// A small made-up window drawn in one appearance of the app's theme, whatever the app is in. The one(s) in use are outlined.
public struct ThemeSample: View {
    var scheme: ColorScheme
    var chosen: Bool
    @Environment(\.brandTheme) private var theme

    public init(_ scheme: ColorScheme, chosen: Bool = false) {
        self.scheme = scheme
        self.chosen = chosen
    }

    public var body: some View {
        VStack(spacing: 4) {
            VStack(spacing: 0) {
                HStack(spacing: 0) {
                    VStack(alignment: .leading, spacing: 6) {
                        Capsule().fill(theme.primary).frame(height: 5)
                        Capsule().fill(theme.subtleForeground).frame(height: 5)
                        Capsule().fill(theme.subtleForeground).frame(height: 5)
                        Spacer(minLength: 0)
                    }
                    .padding(8).frame(width: 38)
                    VStack(alignment: .leading, spacing: 6) {
                        Capsule().fill(theme.foreground).frame(width: 46, height: 6)
                        row(current: true)
                        row(current: false)
                        Spacer(minLength: 0)
                    }
                    .padding(8).frame(maxWidth: .infinity, alignment: .leading)
                    // The page, inset in the window.
                    .background(theme.background, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
                    .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall).strokeBorder(theme.divider))
                    .padding(.top, 4).padding(.trailing, 4)
                }
                HStack(spacing: 5) {
                    Capsule().fill(theme.foreground).frame(width: 30, height: 4)
                    Spacer(minLength: 0)
                    Circle().fill(theme.foreground).frame(width: 8, height: 8)
                    Spacer(minLength: 0)
                    Capsule().fill(theme.divider).frame(width: 30, height: 4)
                }
                .padding(.horizontal, 8).frame(height: 18)
            }
            .frame(width: 160, height: 92)
            .background(theme.chrome)
            .clipShape(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
            .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall).stroke(chosen ? theme.primary : theme.divider, lineWidth: chosen ? 2 : 1))
            .environment(\.colorScheme, scheme)
            Text(scheme == .dark ? "Dark" : "Light").font(BrandFont.small).foregroundStyle(theme.mutedForeground)
        }
    }

    private func row(current: Bool) -> some View {
        HStack(spacing: 5) {
            RoundedRectangle(cornerRadius: 2).fill(theme.muted).frame(width: 10, height: 10)
            Capsule().fill(current ? theme.primary : theme.mutedForeground).frame(width: current ? 56 : 44, height: 5)
        }
    }
}
