import SwiftUI
#if os(macOS)
import AppKit
#else
import UIKit
#endif

// The type scale for what SwiftUI does not draw (an NSTextView, an attributed string): the same sizes, weights and design as `BrandFont`.
extension BrandFont {
    #if os(macOS)
    public typealias Native = NSFont
    #else
    public typealias Native = UIFont
    #endif

    /// The names of `BrandFont`'s fonts.
    public enum Style: CaseIterable, Sendable {
        case body, input, rowTitle, small, tiny, title, heading, mono, pageTitle, toolbarTitle, detail
    }

    /// `BrandFont.body` and the rest as an `NSFont` or `UIFont`. On iPhone and iPad it is the size for the Dynamic Type setting at
    /// the time of the call, so ask again when that changes.
    public static func native(_ style: Style) -> Native {
        switch style {
        case .body: native(14, .body)
        case .input: native(pointerOrTouch(14, 17 / scale), .body)
        case .rowTitle, .heading: native(14, .body, weight: .medium)
        case .small: native(12.5, .subheadline)
        case .tiny: native(11.5, .caption)
        case .title: native(28, .title, weight: .semibold)
        case .mono: native(12, .footnote, monospaced: true)
        case .pageTitle: native(24, .title, weight: .semibold)
        case .toolbarTitle: native(17, .body, weight: .semibold)
        case .detail: native(12, .caption)
        }
    }

    /// `BrandFont.sized` as an `NSFont` or `UIFont`: a size of your own in the same type.
    public static func nativeSized(_ size: CGFloat, weight: Native.Weight = .regular, monospaced: Bool = false) -> Native {
        native(size, .body, weight: weight, monospaced: monospaced)
    }

    private static func native(_ size: CGFloat, _ style: Font.TextStyle, weight: Native.Weight = .regular, monospaced: Bool = false) -> Native {
        #if os(macOS)
        let points = size
        #else
        // As the SwiftUI fonts do: the text style's size now, by this size's share of the style's standard one.
        let (textStyle, standard): (UIFont.TextStyle, CGFloat) = switch style {
        case .title: (.title1, 28)
        case .subheadline: (.subheadline, 15)
        case .footnote: (.footnote, 13)
        case .caption: (.caption1, 12)
        default: (.body, 17)
        }
        let points = UIFont.preferredFont(forTextStyle: textStyle).pointSize * size * scale / standard
        #endif
        return monospaced ? .monospacedSystemFont(ofSize: points, weight: weight) : .systemFont(ofSize: points, weight: weight)
    }
}
