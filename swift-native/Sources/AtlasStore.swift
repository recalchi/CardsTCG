import SwiftUI
import FirebaseCore
import FirebaseAuth
import FirebaseFirestore
import GoogleSignIn

@MainActor final class AtlasStore: ObservableObject {
    @Published var state = CollectionState() { didSet { save() } }
    @Published var cards: [Card] = []
    @Published var message: String?
    @Published var user: User?
    @Published var busy = false
    @Published var cardOpen = false
    var map: [Int: Card] = [:]
    var banlist: Banlist?
    var relations: [String: [Int]] = [:]
    var summaries: [String: [String: Summary]] = [:]
    var recipes: [String: SummonRecipe] = [:]
    var labels: [String: String] = [:]
    private var authListener: AuthStateDidChangeListenerHandle?
    private let storage: URL
    init(storage: URL? = nil) {
        self.storage = storage ?? URL.applicationSupportDirectory.appending(path: "duel-atlas-swift.json")
        if ProcessInfo.processInfo.arguments.contains("--reset-test-state") { try? FileManager.default.removeItem(at: self.storage) }
        if let data = try? Data(contentsOf: self.storage), let saved = try? JSONDecoder().decode(CollectionState.self, from: data) { state = saved }
        do {
            cards = try load("cards"); map = Dictionary(uniqueKeysWithValues: cards.map { ($0.id, $0) })
            banlist = try load("banlist"); relations = try load("relations"); summaries = try load("summaries"); labels = try load("labels"); recipes = try load("recipes")
        } catch { message = "Catálogo indisponível / Catalog unavailable: \(error.localizedDescription)" }
        if FirebaseApp.app() != nil { authListener = Auth.auth().addStateDidChangeListener { [weak self] _, user in Task { @MainActor in self?.user = user } } }
    }
    private func load<T: Decodable>(_ name: String) throws -> T {
        guard let url = Bundle.main.url(forResource: name, withExtension: "json") else { throw DeckError.invalid(name) }
        return try JSONDecoder().decode(T.self, from: Data(contentsOf: url))
    }
    func t(_ pt: String, _ en: String) -> String { state.language == "pt" ? pt : en }
    func label(_ value: String) -> String { state.language == "pt" ? labels[value] ?? value : value }
    func save() {
        do { try FileManager.default.createDirectory(at: storage.deletingLastPathComponent(), withIntermediateDirectories: true); try JSONEncoder().encode(state).write(to: storage, options: .atomic) }
        catch { message = "Falha ao salvar / Save failed: \(error.localizedDescription)" }
    }
    var active: Deck? { state.decks.first { $0.id == state.activeID } ?? state.decks.first }
    func newDeck() { var d = Deck(); d.name = t("Meu deck", "My deck"); state.decks.append(d); state.activeID = d.id }
    func viewed(_ card: Card) { CardTouchSound.shared.play(); state.recent = Array(([card.id] + state.recent.filter { $0 != card.id }).prefix(20)) }
    func favorite(_ card: Card) { if state.favorites.contains(card.id) { state.favorites.removeAll { $0 == card.id } } else { state.favorites.append(card.id) } }
    func pin(_ card: Card, slot: Int) { while state.pins.count < 2 { state.pins.append(nil) }; state.pins[slot] = state.pins[slot] == card.id ? nil : card.id; state.heroMode = "custom" }
    var hero: [Card?] {
        let heroDeck = ([active].compactMap { $0 } + state.decks).first { !$0.all.isEmpty }
        var pool = state.heroMode == "recent" ? state.recent : (heroDeck?.all ?? []) + state.recent
        var seen = Set<Int>(); pool = pool.filter { map[$0] != nil && seen.insert($0).inserted }
        if state.heroMode == "custom" {
            let pins = Array((state.pins + [nil,nil]).prefix(2))
            pool = (state.recent + (heroDeck?.all ?? [])).filter { !pins.contains($0) && map[$0] != nil }
            var used = Set<Int>()
            return pins.map { pin in
                if let pin, used.insert(pin).inserted, let card = map[pin] { return card }
                while !pool.isEmpty { let next = pool.removeFirst(); if used.insert(next).inserted { return map[next] } }
                return nil
            }
        }
        return (0..<2).map { $0 < pool.count ? map[pool[$0]] : nil }
    }
    func add(_ card: Card, section: String) {
        if active == nil { newDeck() }
        guard let index = state.decks.firstIndex(where: { $0.id == active?.id }) else { return }
        do { state.decks[index] = try DeckRules.add(card, to: state.decks[index], section: section == "auto" ? (card.isExtra ? "extra" : "main") : section); message = t("Carta adicionada", "Card added") }
        catch { message = error.localizedDescription }
    }
    func remove(_ id: Int, section: String, deckID: String) {
        guard let i = state.decks.firstIndex(where: { $0.id == deckID }), let j = state.decks[i][section].firstIndex(of: id) else { return }
        state.decks[i][section].remove(at: j)
    }
    func restriction(_ id: Int, format: String = "advanced") -> String {
        guard let entry = banlist?.entries[String(id)] else { return "" }
        return format == "traditional" ? entry.traditional : entry.advanced
    }
    func warnings(_ deck: Deck) -> [String] {
        var result: [String] = []
        if deck.main.count < 40 { result.append(t("Main precisa de 40–60 cartas.", "Main needs 40–60 cards.")) }
        for id in Set(deck.all).sorted() {
            let status = restriction(id, format: deck.format)
            let limit = status == "Forbidden" ? 0 : status == "Limited" ? 1 : status == "Semi-Limited" ? 2 : 3
            if deck.all.filter({ $0 == id }).count > limit { result.append("\(map[id]?.title(state.language) ?? String(id)): \(label(status)), \(t("limite", "limit")) \(limit)") }
        }
        return result
    }
    func importText(_ text: String) throws {
        guard text.utf8.count < 1_000_000 else { throw DeckError.invalid("Arquivo muito grande / File too large") }
        if text.trimmingCharacters(in: .whitespacesAndNewlines).hasPrefix("{") || text.hasPrefix("[") {
            let data = Data(text.utf8)
            let incoming: [Deck]
            if let decks = try? JSONDecoder().decode([Deck].self, from: data) { incoming = decks }
            else if let deck = try? JSONDecoder().decode(Deck.self, from: data) { incoming = [deck] }
            else { struct Backup: Decodable { let decks: [Deck] }; incoming = try JSONDecoder().decode(Backup.self, from: data).decks }
            var validated: [Deck] = []
            for source in incoming {
                var d = Deck(); d.name = String(source.name.prefix(100)); d.format = ["casual","advanced","traditional","genesys","goat"].contains(source.format) ? source.format : "casual"
                for section in ["main","extra","side"] { for id in source[section] { guard let c = map[id] else { throw DeckError.invalid("ID: \(id)") }; d = try DeckRules.add(c, to: d, section: section) } }
                validated.append(d)
            }
            state.decks += validated; state.activeID = validated.first?.id ?? state.activeID
        } else { let d = try DeckRules.parseYDK(text, cards: map); state.decks.append(d); state.activeID = d.id }
    }
    func cloudAction(_ action: @escaping () async throws -> Void) {
        guard FirebaseApp.app() != nil else { message = t("Firebase não configurado neste build.", "Firebase is not configured in this build."); return }
        guard !busy else { return }; busy = true
        Task { do { try await action() } catch { message = error.localizedDescription }; busy = false }
    }
    func guest() { cloudAction { _ = try await Auth.auth().signInAnonymously() } }
    func google() { cloudAction {
        guard let client = FirebaseApp.app()?.options.clientID,
              let scene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
              var controller = scene.windows.first(where: { $0.isKeyWindow })?.rootViewController else { throw DeckError.invalid("Google unavailable") }
        while let presented = controller.presentedViewController { controller = presented }
        GIDSignIn.sharedInstance.configuration = GIDConfiguration(clientID: client)
        let result = try await GIDSignIn.sharedInstance.signIn(withPresenting: controller)
        guard let token = result.user.idToken?.tokenString else { throw DeckError.invalid("Missing Google token") }
        let credential = GoogleAuthProvider.credential(withIDToken: token, accessToken: result.user.accessToken.tokenString)
        if let current = Auth.auth().currentUser, current.isAnonymous { _ = try await current.link(with: credential) }
        else { _ = try await Auth.auth().signIn(with: credential) }
    } }
    func logout() { do { try Auth.auth().signOut(); GIDSignIn.sharedInstance.signOut() } catch { message = error.localizedDescription } }
    func saveCloud() { guard let user, let deck = active else { return }; cloudAction {
        try await Firestore.firestore().collection("users").document(user.uid).collection("decks").document(deck.id).setData(["name":deck.name,"format":deck.format,"main":deck.main,"extra":deck.extra,"side":deck.side,"updatedAt":FieldValue.serverTimestamp()])
        self.message = self.t("Deck salvo na nuvem", "Deck saved to cloud")
    } }
    func loadCloud() { guard let user else { return }; cloudAction {
        let snapshot = try await Firestore.firestore().collection("users").document(user.uid).collection("decks").getDocuments()
        let incoming = snapshot.documents.map { doc -> [String: Any] in var value = doc.data(); value.removeValue(forKey: "updatedAt"); value["id"] = doc.documentID; return value }
        let data = try JSONSerialization.data(withJSONObject: incoming)
        try self.importText(String(decoding: data, as: UTF8.self))
        self.message = self.t("Cópias da nuvem carregadas", "Cloud copies loaded")
    } }
}
