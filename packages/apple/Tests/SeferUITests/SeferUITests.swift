import SwiftUI
#if os(macOS)
import AppKit
#endif
import Testing
@testable import SeferUI

@Test func hexIsReadInAnyCase() {
    #expect(HexColor.normalize("3A7BD5") == "#3a7bd5")
    #expect(HexColor.normalize("#3a7bd5") == "#3a7bd5")
    #expect(HexColor.normalize(" #37D ") == "#3377dd")
    #expect(HexColor.normalize("#3a7bd") == nil)
    #expect(HexColor.normalize("blue") == nil)
    #expect(HexColor.normalize("") == nil)
    #expect(HexColor.normalize(nil) == nil)
}

@Test func hexIsWrittenFromColorComponents() {
    #expect(HexColor.hex(red: 0, green: 0.5, blue: 1) == "#0080ff")
    #expect(HexColor.hex(red: -1, green: 2, blue: 0) == "#00ff00") // clamped
}

@Test func thePaletteIsSixteenDistinctColors() {
    #expect(HexColor.palette.count == 16)
    #expect(Set(HexColor.palette.map(\.value)).count == 16)
    #expect(HexColor.palette.allSatisfy { HexColor.normalize($0.value) == $0.value })
}

@Test func aListSelectionStopsAtTheEnds() {
    let ids = [1, 2, 3]
    #expect(ListSelection.moved(nil, in: ids, by: 1) == 1)
    #expect(ListSelection.moved(nil, in: ids, by: -1) == 3)
    #expect(ListSelection.moved(2, in: ids, by: 1) == 3)
    #expect(ListSelection.moved(3, in: ids, by: 1) == 3)
    #expect(ListSelection.moved(1, in: ids, by: -1) == 1)
    #expect(ListSelection.moved(9, in: ids, by: 1) == 1)
    #expect(ListSelection.moved(1, in: [Int](), by: 1) == nil)
}

#if os(macOS)
/// Typing in a dropdown opened over another app must reach it (DIS-8).
@Test @MainActor func aDropdownTakesTheKeyboardWithoutActivatingItsApp() {
    let panel = DropdownPanel(size: NSSize(width: 100, height: 100))
    #expect(panel.styleMask.contains(.nonactivatingPanel))
    #expect(panel.canBecomeKey)
}
#endif

@Test @MainActor func anAvatarWithoutAPictureShowsTheStartOfTheName() {
    #expect(Avatar.shown(" sam", nil) == "S")
    #expect(Avatar.shown("Alex Reed", "al") == "AL")
    #expect(Avatar.shown("", nil) == "")
}
