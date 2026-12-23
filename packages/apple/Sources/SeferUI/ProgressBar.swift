import SwiftUI
import SeferBrand

/// How much of something is done or used, as a thin bar. `value` is a share from 0 to 1, `tint` its color (else `primary`). `marker` (also 0 to 1)
/// draws a line across the bar where the value should be by now, with `markerLabel` over it. The web package (`@seferdesign/ui`) has the same
/// `ProgressBar`. `label` names it for VoiceOver and `valueText` says the value in words (else a percentage).
public struct ProgressBar: View {
    var value: Double
    var tint: Color?
    var height: CGFloat
    var marker: Double?
    var markerLabel: String?
    var label: String
    var valueText: String?
    @Environment(\.brandTheme) private var theme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    public init(value: Double, tint: Color? = nil, height: CGFloat = 6, marker: Double? = nil, markerLabel: String? = nil, label: String = "Progress", valueText: String? = nil) {
        self.value = Self.share(value)
        self.tint = tint
        self.height = height
        self.marker = marker.map(Self.share)
        self.markerLabel = markerLabel
        self.label = label
        self.valueText = valueText
    }

    nonisolated static func share(_ number: Double) -> Double { number.isFinite ? min(max(number, 0), 1) : 0 }

    private var labelHeight: CGFloat { marker != nil && markerLabel != nil ? 16 * BrandFont.scale : 0 }
    /// How far the marker reaches past the bar, above and below.
    private var overhang: CGFloat { marker == nil ? 0 : labelHeight > 0 ? 4 : 2 }

    public var body: some View {
        GeometryReader { box in
            let width = box.size.width
            ZStack(alignment: .topLeading) {
                Group {
                    Capsule().fill(theme.selected)
                    Capsule().fill(tint ?? theme.primary).frame(width: width * value)
                        .animation(reduceMotion ? nil : BrandMotion.fade, value: value)
                }
                .frame(height: height)
                .offset(y: labelHeight + overhang)
                if let marker {
                    let x = width * marker
                    if let markerLabel {
                        Text(markerLabel).font(BrandFont.tiny.weight(.medium)).foregroundStyle(theme.foreground).fixedSize()
                            .position(x: min(max(x, 14), width - 14), y: labelHeight / 2)
                    }
                    // A gap of the page's color on each side, so the line reads on a filled bar too.
                    Rectangle().fill(theme.background).frame(width: 4, height: height + overhang * 2).position(x: x, y: labelHeight + overhang + height / 2)
                    Rectangle().fill(theme.foreground).frame(width: 2, height: height + overhang * 2).position(x: x, y: labelHeight + overhang + height / 2)
                }
            }
        }
        .frame(height: labelHeight + height + overhang * 2)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(label)
        .accessibilityValue(valueText ?? "\(Int((value * 100).rounded()))%")
    }
}
