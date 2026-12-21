// swift-tools-version: 6.4
import PackageDescription

// Sefer Design Co.'s style for Swift apps, in two products (an app links only what it uses):
//   SeferBrand: colors that follow light and dark, type, layout and motion.
//   SeferUI:    the controls every app builds the same way (color field, rich menu picker, chips, filter bar, menu groups, motion modifiers), drawn with SeferBrand.
// SwiftPM reads a remote package's manifest from the root of the repo, so this file stays here and points into packages/apple.
// The values are generated from tokens/tokens.json (`npm run build`); the same file feeds the npm package `@seferdesign/brand`.
let package = Package(
    name: "brand",
    platforms: [.macOS(.v27), .iOS(.v27)],
    products: [
        .library(name: "SeferBrand", targets: ["SeferBrand"]),
        .library(name: "SeferUI", targets: ["SeferUI"]),
    ],
    targets: [
        .target(name: "SeferBrand", path: "packages/apple/Sources/SeferBrand"),
        .target(name: "SeferUI", dependencies: ["SeferBrand"], path: "packages/apple/Sources/SeferUI"),
        .testTarget(name: "SeferBrandTests", dependencies: ["SeferBrand"], path: "packages/apple/Tests/SeferBrandTests"),
        .testTarget(name: "SeferUITests", dependencies: ["SeferUI", "SeferBrand"], path: "packages/apple/Tests/SeferUITests"),
    ]
)
