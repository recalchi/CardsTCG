import Foundation

struct Card: Codable, Identifiable, Hashable {
    let id: Int
    let name: String
    let type: String
    let desc: String
    var name_pt: String?
    var desc_pt: String?
    var pt_source: String?
    var tcg_date: String?
    var catalog_only: Bool?
    var aliases: [String]?
    var passcode: String?
    var konami_id: Int?
    var card_sets: [CardPrinting]?
    var race: String?
    var attribute: String?
    var archetype: String?
    var atk: Int?
    var def: Int?
    var level: Int?
    var linkval: Int?
    func matches(_ query: String) -> Bool {
        if query.isEmpty || Int(query) == id { return true }
        let names = [name,name_pt ?? "",archetype ?? ""]
        let codes = (card_sets ?? []).compactMap { $0.set_code }
        return (names + (aliases ?? []) + codes).joined(separator: " ").localizedStandardContains(query)
    }
    var isExtra: Bool { ["Fusion", "Synchro", "XYZ", "Link"].contains { type.contains($0) } }
    var isModern: Bool { type.contains("Synchro") || type.contains("XYZ") }
    func title(_ language: String) -> String { language == "pt" ? name_pt ?? name : name }
    func effect(_ language: String) -> String { language == "pt" ? desc_pt ?? desc : desc }
}
struct Deck: Codable, Identifiable, Hashable {
    var id = UUID().uuidString
    var name = "Meu deck"
    var format = "casual"
    var main: [Int] = []
    var extra: [Int] = []
    var side: [Int] = []
    var all: [Int] { main + extra + side }
    subscript(section: String) -> [Int] {
        get { section == "extra" ? extra : section == "side" ? side : main }
        set { if section == "extra" { extra = newValue } else if section == "side" { side = newValue } else { main = newValue } }
    }
}
struct CollectionState: Codable {
    var decks: [Deck] = []
    var favorites: [Int] = []
    var recent: [Int] = []
    var pins: [Int?] = [nil, nil]
    var heroMode = "auto"
    var activeID = ""
    var language = "pt"
    var density = 3
}
struct Restriction: Decodable { let advanced: String; let traditional: String }
struct Banlist: Decodable { let source: String; let title: String; let entries: [String: Restriction] }
struct Summary: Decodable { let text: String; let watch: String }
enum DeckError: LocalizedError {
    case invalid(String)
    var errorDescription: String? { if case .invalid(let message) = self { return message }; return nil }
}
enum DeckRules {
    static func add(_ card: Card, to deck: Deck, section: String) throws -> Deck {
        guard card.catalog_only != true, card.type != "Token", card.type != "Skill Card" else { throw DeckError.invalid("Ficha / Habilidade não pertence a este deck. / Token or Skill not supported.") }
        guard section == "side" || (section == "extra") == card.isExtra else { throw DeckError.invalid("Tipo incompatível com a seção. / Wrong deck section.") }
        guard deck.all.filter({ $0 == card.id }).count < 3 else { throw DeckError.invalid("Máximo de 3 cópias entre Main, Extra e Side. / Maximum 3 copies.") }
        guard deck[section].count < (section == "main" ? 60 : 15) else { throw DeckError.invalid("Limite da seção atingido. / Section is full.") }
        var result = deck; result[section].append(card.id); return result
    }
    static func parseYDK(_ text: String, cards: [Int: Card]) throws -> Deck {
        var deck = Deck(); var section = "main"
        for raw in text.components(separatedBy: .newlines) {
            let line = raw.trimmingCharacters(in: .whitespacesAndNewlines)
            if line == "#main" { section = "main"; continue }
            if line == "#extra" { section = "extra"; continue }
            if line == "!side" { section = "side"; continue }
            if line.isEmpty || line.hasPrefix("#") { continue }
            guard let id = Int(line), let card = cards[id] else { throw DeckError.invalid("ID inválido / Invalid ID: \(line)") }
            deck = try add(card, to: deck, section: section)
        }
        return deck
    }
    static func ydk(_ deck: Deck) -> String {
        let main = deck.main.map { String($0) }.joined(separator: "\n")
        let extra = deck.extra.map { String($0) }.joined(separator: "\n")
        let side = deck.side.map { String($0) }.joined(separator: "\n")
        return ["#created by Duel Atlas Swift", "#main", main, "#extra", extra, "!side", side].joined(separator: "\n")
    }
}

struct CardPrinting: Codable, Hashable { var set_name: String?; var set_code: String?; var set_rarity: String? }

enum CardOrdering {
    static func sorted(_ cards: [Card],by order: String,language: String) -> [Card] {
        cards.sorted { a,b in
            if order.hasPrefix("id-") {
                if (a.catalog_only == true) != (b.catalog_only == true) { return a.catalog_only != true }
                return order == "id-asc" ? a.id < b.id : a.id > b.id
            }
            if order.hasPrefix("release-") {
                guard let x = a.tcg_date else { return b.tcg_date == nil ? a.id < b.id : false }
                guard let y = b.tcg_date else { return true }
                if x == y { return a.id < b.id }
                return order == "release-asc" ? x < y : x > y
            }
            return a.title(language).localizedStandardCompare(b.title(language)) == .orderedAscending
        }
    }
}
