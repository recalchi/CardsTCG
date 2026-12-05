import SwiftUI

struct WishChoice: Codable { var quantity = 1; var edition = ""; var condition = "NM/LP"; var language = "PT/EN" }
struct WishlistView: View {
    @EnvironmentObject var store: AtlasStore
    @AppStorage("wishlistChoices") private var saved = "{}"
    @State private var choices: [String: WishChoice] = [:]
    @State private var short = false
    @State private var epicone = false
    var cards: [Card] { store.state.favorites.compactMap { store.map[$0] } }
    func choice(_ id: Int) -> Binding<WishChoice> {
        Binding(get: { choices[String(id)] ?? WishChoice() }, set: { choices[String(id)] = $0; if let data = try? JSONEncoder().encode(choices) { saved = String(decoding: data,as: UTF8.self) } })
    }
    var text: String {
        let heading = epicone ? store.t("Olá, equipe EpicOne! Gostaria de um orçamento:", "Hello EpicOne team! Please send a quote:") : short ? store.t("Lista de compra:", "Shopping list:") : store.t("Olá! Gostaria de um orçamento para estas cartas originais de Yu-Gi-Oh!:", "Hello! Please quote these genuine Yu-Gi-Oh! cards:")
        let lines = cards.map { card -> String in
            let pref = choices[String(card.id)] ?? WishChoice()
            let edition = pref.edition.isEmpty ? store.t("Edição a combinar", "Any printing") : pref.edition
            return "\(pref.quantity)x \(card.title(store.state.language)) / \(card.name) | \(card.passcode ?? String(card.id)) | \(edition) | \(pref.language) | \(pref.condition)"
        }
        return ([heading, ""] + lines + ["",store.t("Informe disponibilidade, edição, condição, idioma, preço unitário, total e frete para meu CEP. Envie fotos reais; confirme comigo antes de substituir uma edição.", "Please confirm stock, set code, condition, language, unit prices, total and shipping. Send actual photos; confirm before substituting printings.")]).joined(separator: "\n")
    }
    var body: some View {
        Form {
            ForEach(cards) { card in
                Section(card.title(store.state.language)) {
                    Stepper(store.t("Quantidade", "Quantity") + ": \(choice(card.id).wrappedValue.quantity)",value: choice(card.id).quantity,in: 1...99)
                    Picker(store.t("Edição", "Printing"),selection: choice(card.id).edition) {
                        Text(store.t("A combinar", "Any printing")).tag("")
                        ForEach(Array(Set((card.card_sets ?? []).compactMap { $0.set_code })).sorted(),id: \.self) { Text($0).tag($0) }
                    }
                    Picker(store.t("Condição", "Condition"),selection: choice(card.id).condition) { ForEach(["NM/LP","NM","LP","MP","HP","DMG"],id: \.self) { Text($0).tag($0) } }
                    Picker(store.t("Idioma", "Language"),selection: choice(card.id).language) { ForEach(["PT/EN","PT","EN","JP","DE","FR","ES","IT"],id: \.self) { Text($0).tag($0) } }
                }
            }
            Section {
                Toggle("EpicOne",isOn:$epicone)
                Toggle(store.t("Lista direta", "Short list"),isOn: $short)
                Text(text).textSelection(.enabled)
                Button(store.t("Copiar lista de compra", "Copy purchase list")) { UIPasteboard.general.string = text; store.message = store.t("Lista copiada", "List copied") }.disabled(cards.isEmpty)
                ShareLink(item: text).disabled(cards.isEmpty)
            }
        }.navigationTitle(store.t("Lista de desejo", "Wishlist"))
            .onAppear { choices = (try? JSONDecoder().decode([String:WishChoice].self,from: Data(saved.utf8))) ?? [:] }
    }
}

struct SummonRecipe: Decodable {
    let kind: String
    var materials: [Int]?
    var method: Int?
    var methods: [Int]?
    var requirement: String?
    var requirement_pt: String?
}
struct RecipeView: View {
    @EnvironmentObject var store: AtlasStore
    let card: Card
    var open: (Card) -> Void
    var recipe: SummonRecipe? { store.recipes[String(card.id)] }
    var body: some View {
        if let recipe {
            let ids = recipe.kind == "fusion" ? (recipe.materials ?? []) + [recipe.method].compactMap { $0 } : recipe.methods ?? []
            VStack(alignment: .leading,spacing: 12) {
                Text(recipe.kind == "fusion" ? store.t("Mapa de Fusão", "Fusion map") : store.t("Mapa de Ritual", "Ritual map")).font(.headline)
                ScrollView(.horizontal) {
                    HStack {
                        ForEach(Array(ids.enumerated()),id: \.offset) { index,id in
                            if let linked = store.map[id] {
                                if index > 0 { Text("+") }
                                Button { open(linked) } label: { VStack { CardImage(card: linked).frame(width: 76,height: 110); Text(linked.title(store.state.language)).font(.caption2).frame(width: 90) } }
                            }
                        }
                        Text("→")
                        CardImage(card: card).frame(width: 76,height: 110)
                    }
                }
                Text((store.state.language == "pt" ? recipe.requirement_pt : recipe.requirement) ?? "").font(.caption)
                if recipe.kind == "fusion" { Text(store.t("Polimerização é apenas um exemplo; fusões de contato e procedimentos próprios podem dispensá-la. Siga o texto da carta.", "Polymerization is only an example; Contact Fusions and other procedures may not use it. Follow card text.")).font(.caption).foregroundStyle(.secondary) }
            }
        }
    }
}
