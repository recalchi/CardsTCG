import SwiftUI

struct QuoteSnapshot: Codable { var checkedAt: String; var entries: [String:[String:String]] }
struct FXRates: Decodable { let date: String; let rates: [String:Double] }
struct PriceResponse: Decodable { struct Item: Decodable { let id: Int; let card_prices: [[String:String]] }; let data: [Item] }
struct Vendor: Identifiable { let id: String; let name: String; let currency: String }
let vendors = [Vendor(id:"tcgplayer_price",name:"TCGplayer",currency:"USD"),Vendor(id:"cardmarket_price",name:"Cardmarket",currency:"EUR"),Vendor(id:"ebay_price",name:"eBay",currency:"USD"),Vendor(id:"amazon_price",name:"Amazon",currency:"USD"),Vendor(id:"coolstuffinc_price",name:"CoolStuffInc",currency:"USD")]
@MainActor final class MarketStore: ObservableObject {
    @Published var snapshot = QuoteSnapshot(checkedAt:"",entries:[:])
    @Published var fx: FXRates?
    @Published var busy = false
    @Published var failed = false
    let cache = URL.cachesDirectory.appending(path:"market-quotes.json")
    init() {
        if let url = Bundle.main.url(forResource:"market-snapshot",withExtension:"json"),let data = try? Data(contentsOf:url),let value = try? JSONDecoder().decode(QuoteSnapshot.self,from:data) { snapshot = value }
        if let data = try? Data(contentsOf:cache),let value = try? JSONDecoder().decode(QuoteSnapshot.self,from:data) { snapshot = value }
    }
    func loadFX() async {
        do {
            let (data,response) = try await URLSession.shared.data(from:URL(string:"https://api.frankfurter.dev/v1/latest?base=USD&symbols=BRL,EUR,GBP,CAD")!)
            guard (response as? HTTPURLResponse)?.statusCode == 200 else { return }
            fx = try JSONDecoder().decode(FXRates.self,from:data)
        } catch { }
    }
    func refresh(_ ids: [Int]) async {
        guard !busy else { return }; busy = true; failed = false; defer { busy = false }
        do {
            let unique = Array(Set(ids.filter { $0 < 1000000000 })).sorted()
            for start in stride(from:0,to:unique.count,by:20) {
                let query = unique[start..<min(start+20,unique.count)].map { String($0) }.joined(separator:",")
                let (data,response) = try await URLSession.shared.data(from:URL(string:"https://db.ygoprodeck.com/api/v7/cardinfo.php?id="+query)!)
                guard (response as? HTTPURLResponse)?.statusCode == 200 else { throw URLError(.badServerResponse) }
                for card in try JSONDecoder().decode(PriceResponse.self,from:data).data { snapshot.entries[String(card.id)] = card.card_prices.first ?? [:] }
                try await Task.sleep(for:.milliseconds(550))
            }
            snapshot.checkedAt = ISO8601DateFormatter().string(from:Date())
            try JSONEncoder().encode(snapshot).write(to:cache,options:.atomic)
            await loadFX()
        } catch { failed = true }
    }
    func price(_ id: Int, vendor: Vendor, currency: String) -> Double? {
        guard let raw = snapshot.entries[String(id)]?[vendor.id],let n = Double(raw),n.isFinite,n > 0 else { return nil }
        if vendor.currency == currency { return n }
        var rates = fx?.rates ?? [:]; rates["USD"] = 1
        guard let from = rates[vendor.currency],let to = rates[currency],from > 0,to > 0 else { return nil }
        return n/from*to
    }
}
struct MarketView: View {
    @EnvironmentObject var store: AtlasStore
    @StateObject private var market = MarketStore()
    let ids: [Int]
    var card: Card? = nil
    @State private var currency = "BRL"
    @State private var source = "tcgplayer_price"
    @State private var edition = ""
    func link(_ base: String) -> URL {
        var components = URLComponents(string:base)!
        let key = base.contains("cardmarket") ? "searchString" : base.contains("ebay") ? "_nkw" : base.contains("ligayugioh") ? "card" : "q"
        components.queryItems = (components.queryItems ?? []) + [URLQueryItem(name:key,value:(card?.name ?? "") + " " + edition)]
        return components.url!
    }
    private var selectedVendors: [Vendor] { vendors.filter { card != nil || $0.id == source } }
    private var printingCodes: [String] { Array(Set((card?.card_sets ?? []).compactMap { $0.set_code })).sorted() }
    private var stamp: String { store.t("Consulta", "Retrieved") + ": " + market.snapshot.checkedAt + " · FX: " + (market.fx?.date ?? "—") }
    var body: some View {
        VStack(alignment: .leading,spacing: 12) {
            Text(card == nil ? store.t("Custo estimado do deck", "Estimated deck cost") : store.t("Identificação e mercado", "Identification and market")).font(.headline)
            identification
            controls
            quotes
            if card != nil { Link(destination:URL(string:"https://www.epicone.com.br/")!) { HStack { Text("EpicOne · Brasil ↗"); Spacer(); Text(store.t("Consultar orçamento", "Request quote")) } }.padding(12).background(.purple.opacity(0.12),in:RoundedRectangle(cornerRadius:12)) }
            refreshControls
            disclosure
        }
        .task { await market.loadFX() }
        .onChange(of:card?.id) { _,_ in edition = "" }
    }
    @ViewBuilder private var identification: some View {
        if let card {
            Text("ID / Passcode: \(card.passcode ?? String(card.id))").textSelection(.enabled)
            if let cid = card.konami_id {
                let url = "https://www.db.yugioh-card.com/yugiohdb/card_search.action?ope=2&cid=\(cid)&request_locale=\(store.state.language)"
                Link("Konami #\(cid)",destination:URL(string:url)!)
            }
            Picker(store.t("Edição para pesquisar", "Printing to research"),selection:$edition) {
                Text(store.t("Qualquer edição", "Any printing")).tag("")
                ForEach(printingCodes,id: \.self) { code in Text(code).tag(code) }
            }
        }
    }
    @ViewBuilder private var controls: some View {
        Picker(store.t("Moeda", "Currency"),selection:$currency) {
            ForEach(["BRL","USD","EUR","GBP","CAD"],id: \.self) { code in Text(code).tag(code) }
        }
        if card == nil {
            Picker(store.t("Fonte", "Source"),selection:$source) { ForEach(vendors) { vendor in Text(vendor.name).tag(vendor.id) } }
        }
    }
    private var quotes: some View {
        ForEach(selectedVendors) { vendor in quoteRow(vendor) }
    }
    private func quoteRow(_ vendor: Vendor) -> some View {
        let values: [Double] = ids.compactMap { market.price($0,vendor:vendor,currency:currency) }
        let total: Double = values.reduce(0.0) { $0 + $1 }
        let formatted = values.isEmpty ? "—" : total.formatted(.currency(code:currency))
        let coverage = "\(values.count)/\(ids.count) " + store.t("cópias com preço; total parcial se faltarem valores.", "copies priced; partial total when values are missing.")
        return VStack(alignment: .leading) {
            if card != nil {
                Link(destination:vendorURL(vendor)) { HStack { Text(vendor.name + " ↗"); Spacer(); Text(formatted).bold() } }.padding(12).background(.purple.opacity(0.12),in:RoundedRectangle(cornerRadius:12))
            } else { HStack { Text(vendor.name); Spacer(); Text(formatted).bold() } }
            if card == nil { Text(coverage).font(.caption) }
        }
    }
    @ViewBuilder private var refreshControls: some View {
        Button(store.t("Atualizar referências", "Refresh references")) { Task { await market.refresh(ids) } }.disabled(market.busy || ids.isEmpty)
        if market.busy { ProgressView() }
        if market.failed { Text(store.t("Falha na consulta; mantida a referência anterior.", "Refresh failed; previous reference retained.")).foregroundStyle(.orange) }
    }
    private var disclosure: some View {
        VStack(alignment: .leading) {
            Text(store.t("Referências via YGOPRODeck; não são preços oficiais Konami nem ofertas da edição escolhida. Frete, impostos, idioma e condição não incluídos. Zero = indisponível.", "References via YGOPRODeck; not official Konami prices or selected-printing offers. Shipping, taxes, language and condition excluded. Zero = unavailable.")).font(.caption).foregroundStyle(.secondary)
            Text(stamp).font(.caption2)
        }
    }
    private func vendorURL(_ vendor: Vendor) -> URL {
        if vendor.id == "amazon_price" {
            var url = URLComponents(string:"https://www.amazon.com/s")!
            url.queryItems = [URLQueryItem(name:"k",value:"Yu-Gi-Oh " + (card?.name ?? "") + " " + edition)]
            return url.url!
        }
        if vendor.id == "coolstuffinc_price" { return URL(string:"https://www.coolstuffinc.com/")! }
        if vendor.id == "cardmarket_price" { return link("https://www.cardmarket.com/en/YuGiOh/Products/Search") }
        if vendor.id == "ebay_price" { return link("https://www.ebay.com/sch/i.html") }
        return link("https://www.tcgplayer.com/search/yugioh/product")
    }
}
