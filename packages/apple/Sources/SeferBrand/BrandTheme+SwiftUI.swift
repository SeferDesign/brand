import SwiftUI

extension EnvironmentValues {
    /// The theme in force for a view. Set it once at the top of an app with `.brandTheme(.pm)`.
    @Entry public var brandTheme: BrandTheme = .base
}

extension View {
    /// Gives this view and everything inside it a theme, and tints controls with its `primary`.
    public func brandTheme(_ theme: BrandTheme) -> some View {
        environment(\.brandTheme, theme).tint(theme.primary)
    }
}

/// A text style of the company's site and print (brand-identity.pdf): weight, size, line height and tracking.
public struct BrandTextStyle: Sendable, Equatable {
    public let weight: Int
    public let size: Double
    /// A multiple of `size`; nil leaves it to the system.
    public let lineHeight: Double?
    /// A fraction of `size` (-0.035 is -3.5%).
    public let tracking: Double

    public init(weight: Int, size: Double, lineHeight: Double?, tracking: Double) {
        self.weight = weight
        self.size = size
        self.lineHeight = lineHeight
        self.tracking = tracking
    }
}

/// What differs between a pointer (Mac) and a finger (iPhone, iPad).
package func pointerOrTouch(_ pointer: CGFloat, _ touch: CGFloat) -> CGFloat {
    #if os(macOS)
    pointer
    #else
    touch
    #endif
}

extension BrandTheme {
    /// The mark color of a client's or project's status: "active" is green, "paused" amber, anything else ("done", "archived") the quiet grey.
    /// Draw it as a dot beside the status's name, never alone.
    public func status(_ name: String) -> Color {
        switch name.lowercased() {
        case "active": statusActive
        case "paused": statusPaused
        default: statusDone
        }
    }
}

extension Brand {
    /// `BrandTheme.status(_:)` of the theme in use.
    public static func status(_ name: String) -> Color { theme.status(name) }
}
