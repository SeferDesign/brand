import SwiftUI
import SeferBrand

// The short message at the foot of a window: what something did, or how far it is. The web package (`@seferdesign/ui`) has `Toaster`.

/// How far something that takes a while is, and the step it is on.
public struct StepProgressBar: View {
    var fraction: Double
    var text: String
    @Environment(\.brandTheme) private var theme

    public init(_ text: String, fraction: Double) {
        self.text = text
        self.fraction = min(max(fraction, 0), 1)
    }

    public var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(text).font(BrandFont.tiny).foregroundStyle(theme.mutedForeground)
            ProgressView(value: fraction).controlSize(.small)
        }
        .accessibilityElement(children: .combine)
    }
}

/// A message for `.toast(_:)`. Keep the same value and change `text` or `progress` to update it in place.
public struct Toast: Identifiable {
    /// `progress` is for something still going on, `success` for what is done, `failure` for what was not.
    public enum Kind: Sendable { case progress, success, failure }

    public let id = UUID()
    public var kind: Kind
    public var text: String
    public var progress: (text: String, fraction: Double)?
    /// A button in the toast. Tapping it also dismisses the toast.
    public var action: (label: String, perform: @MainActor () -> Void)?
    /// How long it stays; nil until it is replaced or tapped.
    public var seconds: Double?

    public init(_ kind: Kind, _ text: String, action: (label: String, perform: @MainActor () -> Void)? = nil) {
        self.kind = kind
        self.text = text
        self.action = action
        // Long enough to reach for the button when there is one.
        seconds = kind == .progress ? nil : kind == .failure || action != nil ? 8 : 4
    }
}

/// The toast itself, for an app that places it in a window of its own.
public struct ToastCard: View {
    var toast: Toast
    var dismiss: () -> Void
    @Environment(\.brandTheme) private var theme

    public init(_ toast: Toast, dismiss: @escaping () -> Void) {
        self.toast = toast
        self.dismiss = dismiss
    }

    private var mark: (icon: String, color: Color) {
        switch toast.kind {
        case .progress: ("hourglass", theme.inProgress)
        case .success: ("circle-check", theme.success)
        case .failure: ("triangle-alert", theme.danger)
        }
    }

    public var body: some View {
        HStack(spacing: 8) {
            Lucide(mark.icon).foregroundStyle(mark.color)
            VStack(alignment: .leading, spacing: 8) {
                Text(toast.text).font(BrandFont.body).lineLimit(3).fixedSize(horizontal: false, vertical: true)
                if let progress = toast.progress { StepProgressBar(progress.text, fraction: progress.fraction) }
            }
            if let action = toast.action {
                Button(action.label) { dismiss(); action.perform() }.buttonStyle(.quiet)
            }
        }
        .padding(.horizontal, 14).padding(.vertical, 10)
        .background(.regularMaterial, in: RoundedRectangle(cornerRadius: BrandLayout.radius))
        .overlay(RoundedRectangle(cornerRadius: BrandLayout.radius).strokeBorder(theme.divider))
        .shadow(color: theme.shadow.opacity(0.2), radius: 12, y: 4)
        .frame(maxWidth: 520)
        .onTapGesture { dismiss() }
        .accessibilityElement(children: .contain)
    }
}

private struct ToastModifier: ViewModifier {
    @Binding var toast: Toast?
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func body(content: Content) -> some View {
        content
            .overlay(alignment: .bottom) {
                if let shown = toast {
                    ToastCard(shown) { toast = nil }
                        .padding(16)
                        .transition(reduceMotion ? .opacity : .move(edge: .bottom).combined(with: .opacity))
                }
            }
            .animation(.easeOut(duration: 0.15), value: toast?.id)
            .task(id: toast?.id) {
                guard let shown = toast else { return }
                // The toast never takes focus, so VoiceOver is told rather than left to find it.
                AccessibilityNotification.Announcement(shown.text).post()
                guard let seconds = shown.seconds, (try? await Task.sleep(for: .seconds(seconds))) != nil else { return }
                if toast?.id == shown.id { toast = nil }
            }
    }
}

extension View {
    /// Shows `toast` at the bottom of this view, and clears it when its time is up.
    public func toast(_ toast: Binding<Toast?>) -> some View { modifier(ToastModifier(toast: toast)) }
}
