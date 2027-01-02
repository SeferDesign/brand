import SwiftUI
import Testing
import SeferBrand
@testable import SeferUI

@Test func aBarsShareStaysBetweenNoneAndAll() {
    #expect(ProgressBar.share(-1) == 0)
    #expect(ProgressBar.share(0.4) == 0.4)
    #expect(ProgressBar.share(3) == 1)
    #expect(ProgressBar.share(.nan) == 0)
}

#if !os(macOS)
/// The height a line of text takes at a Dynamic Type setting.
@MainActor private func lineHeight(_ font: Font, _ size: DynamicTypeSize) -> CGFloat {
    let host = UIHostingController(rootView: Text("Ag").font(font).environment(\.dynamicTypeSize, size))
    return host.sizeThatFits(in: CGSize(width: 1000, height: 1000)).height
}

@MainActor @Test func theFontsGrowWithDynamicType() {
    for font in [BrandFont.body, BrandFont.input, BrandFont.rowTitle, BrandFont.small, BrandFont.tiny, BrandFont.title, BrandFont.heading, BrandFont.mono, BrandFont.sized(13.5)] {
        #expect(lineHeight(font, .accessibility3) > lineHeight(font, .large) * 1.4)
        #expect(lineHeight(font, .xSmall) < lineHeight(font, .large))
    }
}

@MainActor @Test func atTheStandardSettingTheFontsKeepTheirSizes() {
    for (font, points) in [(BrandFont.body, 14.0), (BrandFont.small, 12.5), (BrandFont.tiny, 11.5), (BrandFont.title, 28.0)] {
        let weight: Font.Weight = points == 28 ? .semibold : .regular
        #expect(abs(lineHeight(font, .large) - lineHeight(.system(size: points * BrandFont.scale, weight: weight), .large)) <= 1.5)
    }
}
#endif
