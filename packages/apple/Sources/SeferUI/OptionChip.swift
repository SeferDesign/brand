import SwiftUI
import SeferBrand

/// A small option of a form: a hairline chip that is lit in the accent color when it is on. With no title it is an icon alone.
public struct OptionChip: View {
    public var title: String?
    public var icon: String
    public var on: Bool
    public var label: String?
    public var action: () -> Void
    @Environment(\.isEnabled) private var enabled
    @State private var hovering = false

    public init(title: String? = nil, icon: String, on: Bool, label: String? = nil, action: @escaping () -> Void) {
        self.title = title
        self.icon = icon
        self.on = on
        self.label = label
        self.action = action
    }

    public var body: some View {
        Button(action: action) {
            OptionChipLabel(title: title, icon: icon, on: on, hovering: hovering)
        }
        .buttonStyle(.plain)
        .onHover { hovering = $0 }
        .opacity(enabled ? 1 : 0.4)
        .accessibilityLabel(label ?? title ?? "")
        .accessibilityValue(on ? "On" : "Off")
        .accessibilityAddTraits(.isToggle)
    }
}

/// How an option chip looks, for a chip that opens a menu instead of switching on and off.
public struct OptionChipLabel: View {
    public var title: String?
    public var icon: String
    public var on: Bool
    public var hovering: Bool
    @Environment(\.brandTheme) private var theme

    public init(title: String? = nil, icon: String, on: Bool, hovering: Bool = false) {
        self.title = title
        self.icon = icon
        self.on = on
        self.hovering = hovering
    }

    public var body: some View {
        HStack(spacing: 6) {
            Lucide(icon, size: 13).foregroundStyle(on ? theme.primary : theme.mutedForeground)
            if let title { Text(title).lineLimit(1) }
        }
        .font(BrandFont.body).foregroundStyle(theme.foreground)
        .padding(.horizontal, 8).frame(minHeight: 24)
        .background(hovering ? theme.selected : on ? theme.primary.opacity(0.12) : theme.hover, in: RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
        .overlay(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall).strokeBorder(on ? theme.primary.opacity(0.45) : theme.divider, lineWidth: 1))
        .contentShape(RoundedRectangle(cornerRadius: BrandLayout.radiusSmall))
    }
}
