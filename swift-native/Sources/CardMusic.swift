import SwiftUI
import AVFoundation

@MainActor
final class CardMusicPlayer: ObservableObject {
    private var player: AVAudioPlayer?
    private var currentTrack = ""
    @Published var unavailable = false
    func update(enabled: Bool, volume: Double, active: Bool, track: String) {
        if track != currentTrack { stop(); currentTrack = track }
        guard enabled && active else { player?.pause(); return }
        do {
            if player == nil {
                guard let url = Bundle.main.url(forResource: track == "original" ? "atlas-card-room" : track, withExtension: track == "original" ? "wav" : "mp3") else { unavailable = true; return }
                // Respect silent mode and mix with any music already playing.
                try AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
                player = try AVAudioPlayer(contentsOf: url)
                player?.numberOfLoops = -1
                player?.prepareToPlay()
            }
            player?.volume = Float(max(0,min(1,volume)))
            unavailable = !(player?.play() ?? false)
        } catch { unavailable = true }
    }
    func stop() { player?.stop(); player = nil }
}

struct CardMusicControls: View {
    @EnvironmentObject var store: AtlasStore
    @Environment(\.scenePhase) private var phase
    @AppStorage("cardMusicEnabled") private var enabled = true
    @AppStorage("cardMusicVolume") private var volume = 0.25
    @AppStorage("cardMusicTrack") private var track = "password"
    @AppStorage("cardTouchEnabled") private var effects = true
    @StateObject private var music = CardMusicPlayer()
    private func sync() { music.update(enabled: enabled,volume: volume,active: phase == .active,track: track) }
    var body: some View {
        VStack(alignment: .leading,spacing: 8) {
            Toggle(store.t("Música da carta", "Card music"),isOn: $enabled)
            HStack { Image(systemName: "speaker.wave.1"); Slider(value: $volume,in: 0...1).accessibilityLabel(store.t("Volume da música", "Music volume")); Image(systemName: "speaker.wave.3") }
            Picker(store.t("Trilha", "Soundtrack"),selection: $track) {
                Text("Password · Zombie Kabuto").tag("password")
                Text("Input Name Menu · Zombie Kabuto").tag("input-name")
                Text("Duel Ground · Zombie Kabuto").tag("duel-ground")
                Text("Pharaoh’s Palace · Zombie Kabuto").tag("pharaoh-palace")
                Text("Duel Atlas · Sala das cartas").tag("original")
            }
            Toggle(store.t("Sons ao tocar", "Touch sounds"),isOn: $effects)
            if music.unavailable { Text(store.t("Áudio indisponível", "Audio unavailable")).font(.caption) }
        }
        .onAppear { sync() }
        .onChange(of: enabled) { _,_ in sync() }
        .onChange(of: volume) { _,_ in sync() }
        .onChange(of: track) { _,_ in sync() }
        .onChange(of: phase) { _,_ in sync() }
        .onDisappear { music.stop() }
    }
}

@MainActor final class CardTouchSound {
    static let shared = CardTouchSound()
    private var player: AVAudioPlayer?
    private var last = Date.distantPast
    func play() {
        guard UserDefaults.standard.object(forKey:"cardTouchEnabled") as? Bool != false,
              Date().timeIntervalSince(last) > 0.09 else { return }
        last = Date()
        do {
            if player == nil {
                guard let url = Bundle.main.url(forResource:"card-touch",withExtension:"wav") else { return }
                try AVAudioSession.sharedInstance().setCategory(.ambient,mode:.default)
                player = try AVAudioPlayer(contentsOf:url)
            }
            player?.currentTime = 0; player?.volume = 0.3; player?.play()
        } catch { }
    }
}
