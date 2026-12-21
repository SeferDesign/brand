import SwiftUI
import SeferBrand

/// A button with Linear's quiet look: grey text and a hairline, `primary` (the app's accent) when it is the main action. It darkens under
/// the pointer.
public struct QuietButtonStyle: ButtonStyle {
    public var prominent: Bool
    /// Fills the width it is given, with its label at the leading edge, and is a little taller (the buttons of a grid).
    public var fill: Bool

    public init(prominent: Bool = false, fill: Bool = false) {
        self.prominent = prominent
        self.fill = fill
    }

    public func makeBody(configuration: Configuration) -> some View {
        Lit(configuration: configuration, prominent: prominent, fill: fill)
    }

    private struct Lit: View {
        var configuration: ButtonStyleConfiguration
        var prominent: Bool
        var fill: Bool
        @Environment(\.brandTheme) private var theme
        @Environment(\.isEnabled) private var enabled
        @Environment(\.isFocused) private var focused
        @State private var hovering = false

        var body: some View {
            let lit = (hovering || focused) && enabled
            configuration.label
                // A Label in a list or form row on iOS is drawn as its icon alone, which left buttons blank: always show both.
                .labelStyle(.titleAndIcon)
                .font(BrandFont.small.weight(.medium))
                .lineLimit(1).fixedSize(horizontal: !fill, vertical: true)
                .foregroundStyle(prominent ? theme.primaryForeground : theme.foreground)
                .frame(maxWidth: fill ? .infinity : nil, alignment: .leading)
                .padding(.horizontal, 10)
                .frame(height: fill ? 34 : 26)
                .background(prominent ? theme.primary : configuration.isPressed || lit ? theme.selected : theme.hover, in: RoundedRectangle(cornerRadius: 6))
                .overlay(RoundedRectangle(cornerRadius: 6).strokeBorder(prominent ? .clear : theme.divider, lineWidth: 1))
                .opacity(!enabled ? 0.4 : configuration.isPressed ? 0.85 : prominent && lit ? 0.9 : 1)
                .pressFeel(configuration.isPressed)
                .animation(.easeOut(duration: 0.12), value: lit)
                .onHover { hovering = $0 }
        }
    }
}

extension ButtonStyle where Self == QuietButtonStyle {
    public static var quiet: QuietButtonStyle { QuietButtonStyle() }
    public static var prominent: QuietButtonStyle { QuietButtonStyle(prominent: true) }
    /// Quiet, as wide as the cell it is in.
    public static var quietFill: QuietButtonStyle { QuietButtonStyle(fill: true) }
}

extension View {
    /// No system focus ring on the Mac (a square outline that sits badly with the rounded fills): the app's own buttons, fields and rows
    /// light up with a soft rounded fill when the keyboard reaches them instead. Apply it at the root of each window.
    public func softFocus() -> some View {
        #if os(macOS)
        focusEffectDisabled()
        #else
        self
        #endif
    }

    /// Paths, repository names and ids are typed exactly: no capital letters or correction on iPhone and iPad.
    @ViewBuilder func textInputAutocapitalizationNever() -> some View {
        #if os(macOS)
        self
        #else
        textInputAutocapitalization(.never)
        #endif
    }
}
