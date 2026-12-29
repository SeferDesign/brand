import SwiftUI
import Testing
@testable import SeferBrand

#if canImport(AppKit)
import AppKit

/// A color as "#rrggbb" in an appearance, to compare with what tokens.json says.
private func hex(_ color: Color, dark: Bool) -> String {
    var result = ""
    NSAppearance(named: dark ? .darkAqua : .aqua)!.performAsCurrentDrawingAppearance {
        let c = NSColor(color).usingColorSpace(.sRGB)!
        result = String(format: "#%02x%02x%02x", Int((c.redComponent * 255).rounded()), Int((c.greenComponent * 255).rounded()), Int((c.blueComponent * 255).rounded()))
    }
    return result
}

@Test func pmAccentFollowsTheAppearance() {
    #expect(hex(BrandTheme.pm.primary, dark: false) == "#0f766e")
    #expect(hex(BrandTheme.pm.primary, dark: true) == "#62c2b3")
}

@Test func baseUsesInkAsPrimary() {
    #expect(hex(BrandTheme.base.primary, dark: false) == "#1b1c1f")
    #expect(hex(BrandTheme.base.primary, dark: true) == "#edeef0")
}

@Test func anAppKeepsTheBaseForWhatItDoesNotChange() {
    #expect(hex(BrandTheme.pm.background, dark: false) == hex(BrandTheme.base.background, dark: false))
    #expect(hex(BrandTheme.pm.border, dark: false) == hex(BrandTheme.base.border, dark: false))
}

@Test func companyColorsAreTheSites() {
    #expect(hex(BrandCompany.black, dark: false) == "#121212")
    #expect(hex(BrandCompany.sun, dark: true) == "#d98e1f")
}

@Test func statusColorsAreTheTokens() {
    #expect(hex(BrandTheme.pm.status("active"), dark: false) == "#2f7a55")
    #expect(hex(BrandTheme.pm.status("Paused"), dark: true) == "#d3b36c")
    #expect(hex(BrandTheme.pm.status("done"), dark: false) == "#9a9ca4")
    #expect(hex(BrandTheme.pm.status("archived"), dark: true) == "#6b6d75")
    Brand.use(.pm)
    #expect(Brand.status("active") == BrandTheme.pm.statusActive)
    Brand.use(.base)
}

@Test func menuImagesAreTemplates() {
    let image = Lucide.menuImage("bell") // the app's own catalog holds the icon; here there is none, and the image is still a 16 pt template
    #expect(image.isTemplate)
    #expect(image.size == NSSize(width: 16, height: 16))
}
#endif

@Test func lucideIsNamed() {
    #expect(Lucide.defaultSize == 14)
    #expect(Lucide.asset("bell") == "lucide-bell")
}

@Test func hexParsing() {
    #expect(Tone(hex: "#0f766e") == Tone(0x0F766E))
    #expect(Tone(hex: "0F766E") == Tone(0x0F766E))
    #expect(Tone(hex: "#fff") == nil)
    #expect(Tone(hex: nil) == nil)
    #expect(Color(hex: "nope") == nil)
}

@Test func everyThemeIsListedByName() {
    #expect(BrandTheme.all.map(\.name) == ["base", "pm", "biz", "dispatch", "reader", "github-actions", "spotify", "cal", "doors", "nanit", "git"])
}

@Test func brandReadsTheThemeAnAppSetsAtLaunch() {
    #expect(Brand.theme.name == "base")
    Brand.use(.pm)
    #expect(Brand.theme.name == "pm")
    #expect(Brand.mutedForeground == BrandTheme.pm.mutedForeground)
    #expect(Brand.primary == BrandTheme.pm.primary)
    Brand.use(.base)
}

@Test func theTouchScaleIsPublic() {
    #if os(macOS)
    #expect(BrandFont.scale == 1)
    #else
    #expect(BrandFont.scale > 1)
    #endif
}
