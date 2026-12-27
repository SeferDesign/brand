import SwiftUI
import SeferBrand

// The parts of a launcher: the field at the top, section names, and lines. The app owns the list, the keys and what a line does.

public nonisolated enum PaletteMetrics {
    #if os(macOS)
    public static let inset: CGFloat = 22, fieldHeight: CGFloat = 64, fieldSize: CGFloat = 20
    #else
    public static let inset: CGFloat = 16, fieldHeight: CGFloat = 54, fieldSize: CGFloat = 17
    #endif
}

/// The field at the top, after a magnifier. `accessory` is at the far end (a warning).
public struct PaletteField<Accessory: View>: View {
    var prompt: String
    @Binding var text: String
    var focused: FocusState<Bool>.Binding
    var onSubmit: () -> Void
    @ViewBuilder var accessory: Accessory
    @Environment(\.brandTheme) private var theme

    public init(_ prompt: String, text: Binding<String>, focused: FocusState<Bool>.Binding, onSubmit: @escaping () -> Void, @ViewBuilder accessory: () -> Accessory) {
        self.prompt = prompt
        _text = text
        self.focused = focused
        self.onSubmit = onSubmit
        self.accessory = accessory()
    }

    public var body: some View {
        HStack(spacing: 10) {
            Lucide("search").foregroundStyle(theme.mutedForeground).frame(width: 18)
            TextField(prompt, text: $text)
                .textFieldStyle(.plain).font(BrandFont.sized(PaletteMetrics.fieldSize)).focused(focused)
                .onSubmit(onSubmit)
            accessory
        }
        .padding(.horizontal, PaletteMetrics.inset).frame(height: PaletteMetrics.fieldHeight)
    }
}

public struct PaletteSectionTitle: View {
    var title: String
    @Environment(\.brandTheme) private var theme

    public init(_ title: String) { self.title = title }

    public var body: some View {
        #if os(macOS)
        Text(title).font(BrandFont.sized(12).weight(.semibold)).foregroundStyle(theme.mutedForeground).padding(.horizontal, PaletteMetrics.inset).padding(.top, 14).padding(.bottom, 4)
            .accessibilityAddTraits(.isHeader)
        #else
        Text(title).font(BrandFont.tiny.weight(.medium)).foregroundStyle(theme.subtleForeground).padding(.horizontal, PaletteMetrics.inset).padding(.top, 10).padding(.bottom, 4)
            .accessibilityAddTraits(.isHeader)
        #endif
    }
}

/// One line. On the Mac: the icon, the title, then `subtitle` and `trailing` at the far end, what ↩ does (`verb`) and the ⌘ number.
/// On a phone the subtitle goes under the title.
public struct PaletteRow<Icon: View>: View {
    var title: String
    var subtitle: String?
    var trailing: String?
    var trailingTint: Color?
    var verb: String?
    var number: Int?
    var selected: Bool
    /// The keyboard is on this line (as opposed to it being the one ↩ would choose from the field).
    var outlined: Bool
    @ViewBuilder var icon: Icon
    @Environment(\.brandTheme) private var theme

    public init(_ title: String, subtitle: String? = nil, trailing: String? = nil, trailingTint: Color? = nil, verb: String? = nil, number: Int? = nil,
                selected: Bool = false, outlined: Bool = false, @ViewBuilder icon: () -> Icon) {
        self.title = title
        self.subtitle = subtitle
        self.trailing = trailing
        self.trailingTint = trailingTint
        self.verb = verb
        self.number = number
        self.selected = selected
        self.outlined = outlined
        self.icon = icon()
    }

    public var body: some View {
        #if os(macOS)
        let inset: CGFloat = 14, margin: CGFloat = 8, height: CGFloat = 38, radius: CGFloat = 10
        #else
        let inset: CGFloat = 10, margin: CGFloat = 6, height: CGFloat = BrandFont.scale > 1 ? 46 : 34, radius: CGFloat = 7
        #endif
        let shape = RoundedRectangle(cornerRadius: radius, style: .continuous)
        line
            .padding(.horizontal, inset).frame(minHeight: height)
            .background(selected ? theme.selected : .clear, in: shape)
            .overlay { if outlined { shape.strokeBorder(theme.primary.opacity(0.7), lineWidth: 1) } }
            .padding(.horizontal, margin)
            .contentShape(Rectangle())
            .accessibilityElement(children: .combine)
            .accessibilityAddTraits(selected ? .isSelected : [])
    }

    private var line: some View {
        HStack(spacing: 10) {
            #if os(macOS)
            icon.frame(width: 18)
            Text(title).font(BrandFont.body).foregroundStyle(theme.foreground).lineLimit(1).layoutPriority(1)
            Spacer(minLength: 0)
            if let subtitle, !subtitle.isEmpty { Text(subtitle).font(BrandFont.small).foregroundStyle(theme.subtleForeground).lineLimit(1) }
            if let trailing { Text(trailing).font(BrandFont.small).foregroundStyle(trailingTint ?? theme.subtleForeground).lineLimit(1).fixedSize() }
            if let verb { Text("\(verb) ↩").font(BrandFont.small).foregroundStyle(theme.primary).lineLimit(1).fixedSize() }
            if let number { Text("⌘\(number)").font(BrandFont.tiny.weight(.medium)).foregroundStyle(theme.mutedForeground).padding(.horizontal, 5).padding(.vertical, 1).background(theme.hover, in: RoundedRectangle(cornerRadius: 4, style: .continuous)).fixedSize() }
            #else
            icon.frame(width: 22)
            // A phone has no room for both on one line: the title, then what it is.
            VStack(alignment: .leading, spacing: 1) {
                Text(title).font(BrandFont.body).foregroundStyle(theme.foreground).lineLimit(1)
                if let subtitle, !subtitle.isEmpty { Text(subtitle).font(BrandFont.small).foregroundStyle(theme.mutedForeground).lineLimit(1) }
            }
            Spacer(minLength: 6)
            if let trailing { Text(trailing).font(BrandFont.small).foregroundStyle(trailingTint ?? theme.subtleForeground).lineLimit(1).fixedSize() }
            #endif
        }
    }
}
