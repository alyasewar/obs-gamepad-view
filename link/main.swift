// Joy-Con Link: lets a Mac read Joy-Con 2 controllers (Nintendo Switch 2).
//
// macOS cannot pair them, because they skip the usual Bluetooth pairing and speak a language of
// their own. They do talk to anyone who connects while they are searching, so this app does that
// and passes the buttons on to the menu page and the OBS overlay, which it also serves itself.
// Everything stays on this Mac: it only listens on 127.0.0.1.
//
// The protocol was worked out by others: github.com/ndeadly/switch2_controller_research
import AppKit
import CoreBluetooth
import Network

let PORT: UInt16 = 4873
let NINTENDO: UInt16 = 0x0553, LEFT: UInt16 = 0x2067, RIGHT: UInt16 = 0x2066
let INPUT = CBUUID(string: "AB7DE9BE-89FE-49AD-828F-118F09DF7FD2"), COMMAND = CBUUID(string: "649D4AC9-8EB7-4E6C-AF44-1EA54FE5F005")

struct Status: Encodable { var bluetooth = "starting", left = false, right = false }

// MARK: - What the pages read

/// Serves the web folder, and `/joycon` as a stream of events.
final class Server {
    private var listener: NWListener?, streams: [ObjectIdentifier: NWConnection] = [:]
    private let root: URL
    var status = Status() { didSet { send(event: "status", statusText) } }
    var failed: ((String) -> Void)?
    private var statusText: String { String(data: (try? JSONEncoder().encode(status)) ?? Data(), encoding: .utf8) ?? "{}" }

    init(root: URL) { self.root = root.standardizedFileURL }

    func start() {
        let options = NWParameters.tcp
        options.requiredLocalEndpoint = .hostPort(host: "127.0.0.1", port: NWEndpoint.Port(rawValue: PORT)!)
        options.allowLocalEndpointReuse = true
        do { listener = try NWListener(using: options) } catch { failed?("\(error)"); return }
        listener?.newConnectionHandler = { [weak self] c in c.start(queue: .main); self?.read(c, Data()) }
        listener?.stateUpdateHandler = { [weak self] in if case .failed(let e) = $0 { self?.failed?("\(e)") } }
        listener?.start(queue: .main)
    }
    func send(event: String, _ text: String) {
        let data = Data("event: \(event)\ndata: \(text)\n\n".utf8)
        for (id, c) in streams { c.send(content: data, completion: .contentProcessed { [weak self] e in if e != nil { DispatchQueue.main.async { self?.streams[id] = nil; c.cancel() } } }) }
    }
    private func read(_ c: NWConnection, _ so: Data) {
        c.receive(minimumIncompleteLength: 1, maximumLength: 8192) { [weak self] data, _, done, error in
            guard let self, let data, error == nil else { c.cancel(); return }
            let all = so + data
            guard let head = String(data: all, encoding: .utf8), head.contains("\r\n\r\n") else { if done || all.count > 16384 { c.cancel() } else { self.read(c, all) }; return }
            self.answer(c, head)
        }
    }
    private func answer(_ c: NWConnection, _ head: String) {
        let lines = head.components(separatedBy: "\r\n"), first = lines[0].split(separator: " ")
        // Only pages opened from this Mac by this address may ask, so no website can listen in.
        let host = lines.first { $0.lowercased().hasPrefix("host:") }?.dropFirst(5).trimmingCharacters(in: .whitespaces) ?? ""
        guard first.count >= 2, first[0] == "GET", ["127.0.0.1:\(PORT)", "localhost:\(PORT)"].contains(host) else { reply(c, "403 Forbidden", "text/plain", Data("No".utf8)); return }
        let path = String(first[1].split(separator: "?", omittingEmptySubsequences: false)[0]).removingPercentEncoding ?? "/"
        if path == "/joycon" {
            let start = "HTTP/1.1 200 OK\r\nContent-Type: text/event-stream\r\nCache-Control: no-store\r\nConnection: keep-alive\r\n\r\nevent: status\ndata: \(statusText)\n\n"
            streams[ObjectIdentifier(c)] = c
            c.stateUpdateHandler = { [weak self] in switch $0 { case .failed, .cancelled: self?.streams[ObjectIdentifier(c)] = nil; default: break } }
            c.send(content: Data(start.utf8), completion: .contentProcessed { _ in }); return
        }
        let file = root.appendingPathComponent(path == "/" ? "index.html" : path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else { reply(c, "404 Not Found", "text/plain", Data("Not found".utf8)); return }
        reply(c, "200 OK", ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css", "svg": "image/svg+xml", "jpg": "image/jpeg"][file.pathExtension] ?? "application/octet-stream", data)
    }
    private func reply(_ c: NWConnection, _ code: String, _ type: String, _ body: Data) {
        let head = "HTTP/1.1 \(code)\r\nContent-Type: \(type)\r\nContent-Length: \(body.count)\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n"
        c.send(content: Data(head.utf8) + body, completion: .contentProcessed { _ in c.cancel() })
    }
}

// MARK: - The Joy-Cons

final class JoyCons: NSObject, CBCentralManagerDelegate, CBPeripheralDelegate {
    private var central: CBCentralManager!, known: [UUID: (side: String, it: CBPeripheral)] = [:], ready: Set<UUID> = [], last: [String: String] = [:]
    var bluetooth: ((String) -> Void)?, changed: ((_ side: String, _ on: Bool) -> Void)?, input: ((String) -> Void)?

    func start() { central = CBCentralManager(delegate: self, queue: .main) }
    func centralManagerDidUpdateState(_ c: CBCentralManager) {
        switch c.state {
        case .poweredOn: bluetooth?("on"); look()
        case .unauthorized: bluetooth?("denied")
        case .poweredOff: known.removeAll(); ready.removeAll(); changed?("L", false); changed?("R", false); bluetooth?("off")
        default: bluetooth?("starting")
        }
    }
    private func look() { central.stopScan(); if central.state == .poweredOn { central.scanForPeripherals(withServices: nil, options: [CBCentralManagerScanOptionAllowDuplicatesKey: true]) } }

    func centralManager(_ c: CBCentralManager, didDiscover p: CBPeripheral, advertisementData ad: [String: Any], rssi: NSNumber) {
        guard known[p.identifier] == nil, let m = ad[CBAdvertisementDataManufacturerDataKey] as? Data, let side = sideOf(m), !known.values.contains(where: { $0.side == side }) else { return }
        known[p.identifier] = (side, p); p.delegate = self; c.connect(p)
        DispatchQueue.main.asyncAfter(deadline: .now() + 12) { [weak self] in if let self, !self.ready.contains(p.identifier), self.known[p.identifier] != nil { c.cancelPeripheralConnection(p); self.known[p.identifier] = nil } }
    }
    func centralManager(_ c: CBCentralManager, didConnect p: CBPeripheral) { p.discoverServices(nil) }
    func centralManager(_ c: CBCentralManager, didFailToConnect p: CBPeripheral, error: Error?) { gone(p) }
    func centralManager(_ c: CBCentralManager, didDisconnectPeripheral p: CBPeripheral, error: Error?) { gone(p) }
    private func gone(_ p: CBPeripheral) { let side = known[p.identifier]?.side; known[p.identifier] = nil; ready.remove(p.identifier); if let side { last[side] = nil; changed?(side, false) }; look() }

    func peripheral(_ p: CBPeripheral, didDiscoverServices error: Error?) { p.services?.forEach { p.discoverCharacteristics([INPUT, COMMAND], for: $0) } }
    func peripheral(_ p: CBPeripheral, didDiscoverCharacteristicsFor s: CBService, error: Error?) {
        guard let command = s.characteristics?.first(where: { $0.uuid == COMMAND }), let input = s.characteristics?.first(where: { $0.uuid == INPUT }) else { return }
        // Turn on buttons and sticks, then the first light, so it stops searching. Motion, mouse and rumble stay off to spare the battery.
        let orders: [[UInt8]] = [[0x0c, 0x91, 0x01, 0x02, 0, 4, 0, 0, 0x03, 0, 0, 0], [0x0c, 0x91, 0x01, 0x04, 0, 4, 0, 0, 0x03, 0, 0, 0], [0x09, 0x91, 0x01, 0x07, 0, 8, 0, 0, 0x01, 0, 0, 0, 0, 0, 0, 0]]
        for (i, o) in orders.enumerated() { DispatchQueue.main.asyncAfter(deadline: .now() + 0.3 + Double(i) * 0.25) { if p.state == .connected { p.writeValue(Data(o), for: command, type: .withoutResponse) } } }
        p.setNotifyValue(true, for: input)
    }
    func peripheral(_ p: CBPeripheral, didUpdateValueFor ch: CBCharacteristic, error: Error?) {
        guard ch.uuid == INPUT, let d = ch.value, let side = known[p.identifier]?.side, let text = report(d, side) else { return }
        if ready.insert(p.identifier).inserted { changed?(side, true) }
        if last[side] != text { last[side] = text; input?(text) }
    }
}
/// Which one it is, from what it says while searching: maker, then 3 bytes, then the usual vendor and product numbers.
func sideOf(_ m: Data) -> String? {
    let b = [UInt8](m), two = { (i: Int) in UInt16(b[i]) | UInt16(b[i + 1]) << 8 }
    guard b.count >= 9, two(0) == NINTENDO, two(5) == 0x057E else { return nil }
    return two(7) == LEFT ? "L" : two(7) == RIGHT ? "R" : nil
}
/// "L 000001 a1b2c3": the side, its three bytes of buttons, and its stick. The page does the rest.
func report(_ d: Data, _ side: String) -> String? {
    let b = [UInt8](d); guard b.count >= 16 else { return nil }
    let hex = { (r: Range<Int>) in b[r].map { String(format: "%02x", $0) }.joined() }
    return "\(side) \(hex(4..<7)) \(hex(side == "L" ? 10..<13 : 13..<16))"
}

// MARK: - The app in the menu bar

final class App: NSObject, NSApplicationDelegate {
    let server = Server(root: Bundle.main.resourceURL!.appendingPathComponent("web")), cons = JoyCons()
    let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength), line = NSMenuItem(title: "", action: nil, keyEquivalent: "")

    func applicationDidFinishLaunching(_ n: Notification) {
        item.button?.image = NSImage(systemSymbolName: "gamecontroller.fill", accessibilityDescription: "Joy-Con Link")
        let menu = NSMenu(); menu.addItem(line); menu.addItem(.separator())
        menu.addItem(withTitle: "Open Gamepad View", action: #selector(open), keyEquivalent: "o"); menu.addItem(withTitle: "Quit", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        item.menu = menu
        server.failed = { [weak self] _ in
            let a = NSAlert(); a.messageText = "Joy-Con Link is already running"; a.informativeText = "Look for the controller in the menu bar, or quit whatever is using port \(PORT)."; a.runModal(); _ = self; NSApp.terminate(nil)
        }
        server.start()
        cons.bluetooth = { [weak self] in self?.server.status.bluetooth = $0; self?.tell() }
        cons.changed = { [weak self] side, on in if side == "L" { self?.server.status.left = on } else { self?.server.status.right = on }; self?.tell() }
        cons.input = { [weak self] in self?.server.send(event: "input", $0) }
        if CommandLine.arguments.contains("--fake") { fake() } else { cons.start() }
        tell(); if !CommandLine.arguments.contains("--quiet") { DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self.open() } }
    }
    @objc func open() { NSWorkspace.shared.open(URL(string: "http://127.0.0.1:\(PORT)/")!) }
    func applicationShouldHandleReopen(_ s: NSApplication, hasVisibleWindows: Bool) -> Bool { open(); return false }
    private func tell() {
        let s = server.status
        line.title = switch (s.bluetooth, s.left, s.right) {
        case ("denied", _, _): "Allow Bluetooth in System Settings, Privacy"
        case ("off", _, _): "Bluetooth is off"
        case (_, true, true): "Both Joy-Cons connected"
        case (_, true, _): "Left Joy-Con connected"
        case (_, _, true): "Right Joy-Con connected"
        default: "Hold the small sync button on a Joy-Con 2"
        }
    }
    /// Pretend presses, to try the pages without a controller.
    private func fake() {
        server.status.bluetooth = "on"; server.status.left = true; server.status.right = true; var n = 0
        Timer.scheduledTimer(withTimeInterval: 0.05, repeats: true) { [weak self] _ in
            n += 1; let on = n / 10 % 2 == 0, v = Int(2048 + 1400 * sin(Double(n) / 12)), stick = String(format: "%02x%02x%02x", v & 255, (v >> 8) | (2048 & 15) << 4, 2048 >> 4)
            self?.server.send(event: "input", "R \(on ? "084000" : "000000") \(stick)"); self?.server.send(event: "input", "L \(on ? "000082" : "000000") 000880")
        }
    }
}
let app = NSApplication.shared, delegate = App()
app.setActivationPolicy(.accessory); app.delegate = delegate; app.run()
