#!/bin/sh
# Builds "Joy-Con Link.app" into build/. Needs the Xcode command line tools (xcode-select --install).
set -e
cd "$(dirname "$0")/.."
app="build/Joy-Con Link.app"
rm -rf "$app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
cp -R web "$app/Contents/Resources/web"
cat > "$app/Contents/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>io.github.alyasewar.joycon-link</string>
<key>CFBundleName</key><string>Joy-Con Link</string>
<key>CFBundleExecutable</key><string>joycon-link</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>LSMinimumSystemVersion</key><string>13.0</string>
<key>LSUIElement</key><true/>
<key>NSBluetoothAlwaysUsageDescription</key><string>To read the buttons of your Joy-Con 2.</string>
</dict></plist>
P
swiftc -O -swift-version 5 link/main.swift -o "$app/Contents/MacOS/joycon-link"
codesign --force --sign - "$app" 2>/dev/null
echo "Built $app"
