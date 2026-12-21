// swift-tools-version: 6.4
import PackageDescription

// Sefer Design Co.'s style for Swift apps: colors that follow light and dark, type, layout and motion.
// SwiftPM reads a remote package's manifest from the root of the repo, so this file stays here and points into packages/apple.
// The values are generated from tokens/tokens.json (`npm run build`); the same file feeds the npm package `@seferdesign/brand`.
let package = Package(
    name: "brand",
    platforms: [.macOS(.v27), .iOS(.v27)],
    products: [
        .library(name: "SeferBrand", targets: ["SeferBrand"]),
    ],
    targets: [
        .target(name: "SeferBrand", path: "packages/apple/Sources/SeferBrand"),
        .testTarget(name: "SeferBrandTests", dependencies: ["SeferBrand"], path: "packages/apple/Tests/SeferBrandTests"),
    ]
)
