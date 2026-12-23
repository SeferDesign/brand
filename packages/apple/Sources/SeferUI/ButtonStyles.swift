import SwiftUI
import SeferBrand

/// A button with Linear's quiet look: grey text and a hairline, `primary` (the app's accent) when it is the main action. It darkens under
/// the pointer.
public struct QuietButtonStyle: ButtonStyle {
    public var prominent: Bool
    /// Fills the width it is given, with its label at the leading edge, and is a little taller (the buttons of a grid).
    public var fill: Bool
    /// As tall as a row, which is 44 pt where it is touched: a screen's main call to action (sign in).
    public var large: Bool

    public init(prominent: Bool = false, fill: Bool = false, large: Bool = false) {
        self.prominent = prominent
        self.fill = fill
        self.large = large
    }

    public func makeBody(configuration: Configuration) -> some View {
        Lit(configuration: configuration, prominent: prominent, fill: fill, large: large)
    }

    private struct Lit: View {
        var configuration: ButtonStyleConfiguration
        var prominent: Bool
        var fill: Bool
        var large: Bool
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
                .frame(minHeight: large ? BrandLayout.rowHeight : fill ? 34 : 26)
                .background(prominent ? theme.primary : configuration.isPressed || lit ? theme.selected : theme.hover, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
                .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall).strokeBorder(prominent ? .clear : theme.divider, lineWidth: 1))
                .opacity(!enabled ? 0.4 : configuration.isPressed ? 0.85 : prominent && lit ? 0.9 : 1)
                .pressFeel(configuration.isPressed)
                .animation(BrandMotion.quickFade, value: lit)
                .onHover { hovering = $0 }
        }
    }
}

extension ButtonStyle where Self == QuietButtonStyle {
    public static var quiet: QuietButtonStyle { QuietButtonStyle() }
    public static var prominent: QuietButtonStyle { QuietButtonStyle(prominent: true) }
    /// Quiet, as wide as the cell it is in.
    public static var quietFill: QuietButtonStyle { QuietButtonStyle(fill: true) }
    /// `.prominent`, tall enough to be a screen's main call to action.
    public static var prominentLarge: QuietButtonStyle { QuietButtonStyle(prominent: true, large: true) }
}

/// The Mac's pointer (or the keyboard) lighting a control up: a faint fill behind it, a little more while pressed. `inset` grows the fill past
/// the control, for a bare icon, without moving anything. The iPhone has no pointer, so nothing shows until a press.
private struct HoverFill: ViewModifier {
    var radius: CGFloat
    var inset: CGFloat
    var pressed: Bool
    @Environment(\.brandTheme) private var theme
    @Environment(\.isEnabled) private var enabled
    @Environment(\.isFocused) private var focused
    @State private var hovering = false

    func body(content: Content) -> some View {
        content
            .background {
                RoundedRectangle(cornerRadius: radius).fill(pressed ? theme.selected : (hovering || focused) && enabled ? theme.hover : .clear).padding(-inset)
            }
            .animation(BrandMotion.quickFade, value: hovering)
            .onHover { hovering = $0 }
    }
}

extension View {
    /// Lights this up under the pointer, for a control that draws itself (a `Menu`'s label, a row).
    public func hoverFill(radius: CGFloat = BrandLayout.radiusSmall, inset: CGFloat = 0, pressed: Bool = false) -> some View {
        modifier(HoverFill(radius: radius, inset: inset, pressed: pressed))
    }
}

/// A button with no look of its own that lights up under the pointer: the plain style for icon buttons and rows, which `.plain` leaves looking
/// dead on the Mac.
public struct HoverButtonStyle: ButtonStyle {
    public var inset: CGFloat

    public init(inset: CGFloat = 0) {
        self.inset = inset
    }

    public func makeBody(configuration: Configuration) -> some View {
        // A bare icon gives under the press; a row (no inset) does not shrink, it only fills.
        configuration.label.hoverFill(inset: inset, pressed: configuration.isPressed).pressFeel(configuration.isPressed && inset > 0, amount: 0.88)
    }
}

extension ButtonStyle where Self == HoverButtonStyle {
    /// For a row or a labelled button.
    public static var hover: HoverButtonStyle { HoverButtonStyle() }
    /// For a bare icon, whose fill reaches 4 pt past it.
    public static var hoverIcon: HoverButtonStyle { HoverButtonStyle(inset: 4) }
}

/// The Cancel button of a form or a dialog: plain grey text with no box, lit softly under the pointer, so it does not compete with the action
/// beside it. Every Cancel button is this (the web's is the ghost button); Esc does the same.
public struct CancelButtonStyle: ButtonStyle {
    public init() {}

    public func makeBody(configuration: Configuration) -> some View {
        Lit(configuration: configuration)
    }

    private struct Lit: View {
        var configuration: ButtonStyleConfiguration
        @Environment(\.brandTheme) private var theme
        @Environment(\.isEnabled) private var enabled
        @Environment(\.isFocused) private var focused
        @State private var hovering = false

        var body: some View {
            let lit = (hovering || focused) && enabled
            configuration.label
                .labelStyle(.titleAndIcon)
                .font(BrandFont.small.weight(.medium))
                .lineLimit(1).fixedSize()
                .foregroundStyle(lit ? theme.foreground : theme.mutedForeground)
                .padding(.horizontal, 10)
                .frame(minHeight: 26)
                .background(configuration.isPressed || lit ? theme.hover : .clear, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
                .opacity(enabled ? 1 : 0.4)
                .pressFeel(configuration.isPressed)
                .animation(BrandMotion.quickFade, value: lit)
                .onHover { hovering = $0 }
        }
    }
}

extension ButtonStyle where Self == CancelButtonStyle {
    public static var cancel: CancelButtonStyle { CancelButtonStyle() }
}

/// An outlined button in a color (a task's "Mark done" is green), so the main way to finish something stands apart from the quiet ones.
/// It fills in while pressed, and a little under the pointer.
public struct TintedButtonStyle: ButtonStyle {
    public var tint: Color

    public init(tint: Color) {
        self.tint = tint
    }

    public func makeBody(configuration: Configuration) -> some View {
        Lit(configuration: configuration, tint: tint)
    }

    private struct Lit: View {
        var configuration: ButtonStyleConfiguration
        var tint: Color
        @Environment(\.isEnabled) private var enabled
        @Environment(\.isFocused) private var focused
        @State private var hovering = false

        var body: some View {
            configuration.label
                // A Label in a list or form row on iOS is drawn as its icon alone, which left buttons blank: always show both.
                .labelStyle(.titleAndIcon)
                .font(BrandFont.small.weight(.medium))
                .lineLimit(1).fixedSize()
                .foregroundStyle(tint)
                .padding(.horizontal, 10)
                .frame(minHeight: 26)
                .background(tint.opacity(configuration.isPressed ? 0.24 : (hovering || focused) && enabled ? 0.12 : 0), in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
                .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall).strokeBorder(tint.opacity(0.45), lineWidth: 1))
                .opacity(enabled ? 1 : 0.4)
                .pressFeel(configuration.isPressed)
                .animation(BrandMotion.quickFade, value: hovering)
                .onHover { hovering = $0 }
        }
    }
}

extension ButtonStyle where Self == TintedButtonStyle {
    public static func tinted(_ tint: Color) -> TintedButtonStyle { TintedButtonStyle(tint: tint) }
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
