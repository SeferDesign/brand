import SwiftUI
import SeferBrand

// The family's few, quiet movements (their values are the brand's, `BrandMotion`): things fade and drift a few points into place instead of
// appearing, and a press gives a little. Each is short (under a third of a second), eases out, and is gone with Reduce Motion, which is
// checked here rather than at each use. The web counterpart is `motion-arrive` and `motion-fade` in `@seferdesign/ui/css`.

enum UIMotion {
    /// Rows beyond the first screenful just appear: nobody sees them arrive, and a long page should not take a second to finish.
    static let staggered = 10

    /// Unit tests draw views without a screen, where nothing runs `onAppear`: a view that starts hidden would be drawn blank.
    static let live = ProcessInfo.processInfo.environment["XCTestConfigurationFilePath"] == nil
}

/// Fades a view in and lifts it into place the first time it appears (`order` puts a pause before it, one `BrandMotion.stagger` per step).
/// `enabled` is read once, when the view is made: a row that scrolls into view later, or arrives after the page has settled, is not
/// animated again, and one drawn with Reduce Motion on is simply there.
private struct Reveal: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var shown: Bool
    var order: Int

    init(order: Int, enabled: Bool) {
        self.order = order
        _shown = State(initialValue: !(enabled && UIMotion.live))
    }

    func body(content: Content) -> some View {
        content
            .opacity(shown ? 1 : 0)
            .offset(y: shown ? 0 : BrandMotion.rise)
            .onAppear {
                guard !shown else { return }
                if reduceMotion { shown = true; return }
                withAnimation(BrandMotion.reveal.delay(Double(min(order, UIMotion.staggered)) * BrandMotion.stagger)) { shown = true }
            }
    }
}

extension View {
    /// Arrives with a fade and a small rise, after `order` beats (a page's lanes, one after another). Pass `enabled: false` for what should
    /// just be there (every page after the first: moving about never feels slow).
    public func reveal(order: Int = 0, enabled: Bool = true) -> some View { modifier(Reveal(order: order, enabled: enabled)) }
}

/// A button that gives under a press and springs back: a few percent smaller while it is held. Reduce Motion keeps the fill but not the squeeze.
private struct PressFeel: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var pressed: Bool
    var amount: CGFloat

    func body(content: Content) -> some View {
        content
            .scaleEffect(pressed && !reduceMotion ? amount : 1)
            .animation(reduceMotion ? nil : pressed ? .easeOut(duration: 0.08) : BrandMotion.release, value: pressed)
    }
}

extension View {
    /// Squeezes slightly while `pressed`, and springs back on release.
    public func pressFeel(_ pressed: Bool, amount: CGFloat = 0.94) -> some View { modifier(PressFeel(pressed: pressed, amount: amount)) }
}

/// A mark that pops when the thing it stands for changes (a checkbox ticking, a status turning to done): it swells past its size and
/// settles. Nothing happens on first draw, only when `value` changes, and not at all with Reduce Motion.
private struct Pop<Value: Equatable & SendableMetatype>: ViewModifier {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    var value: Value

    func body(content: Content) -> some View {
        if reduceMotion || !UIMotion.live {
            content
        } else {
            content.keyframeAnimator(initialValue: 1.0, trigger: value) { view, scale in
                view.scaleEffect(scale)
            } keyframes: { _ in
                KeyframeTrack {
                    CubicKeyframe(0.8, duration: 0.07)
                    SpringKeyframe(1.0, duration: 0.4, spring: .bouncy(duration: 0.4, extraBounce: 0.25))
                }
            }
        }
    }
}

extension View {
    /// Swells past its size and settles whenever `value` changes.
    public func pop<Value: Equatable & SendableMetatype>(on value: Value) -> some View { modifier(Pop(value: value)) }
}
