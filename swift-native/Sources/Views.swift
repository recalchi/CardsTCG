import SwiftUI
import FirebaseCore
import GoogleSignIn
import UniformTypeIdentifiers

private let accent = Color(red: 0.77, green: 0.97, blue: 0.27)
private let atlasBackground = Color(red: 0.045, green: 0.04, blue: 0.085)

@main struct DuelAtlasApp: App {
    @StateObject private var store: AtlasStore
    init() {
        if !ProcessInfo.processInfo.arguments.contains("--reset-test-state"), Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist") != nil { FirebaseApp.configure() }
        _store = StateObject(wrappedValue: AtlasStore())
        URLCache.shared = URLCache(memoryCapacity: 16_000_000, diskCapacity: 180_000_000, directory: URL.cachesDirectory.appending(path: "artwork"))
    }
    var body: some Scene { WindowGroup { RootView().environmentObject(store).preferredColorScheme(.dark).tint(accent).onOpenURL { _ = GIDSignIn.sharedInstance.handle($0) } } }
}
struct RootView: View {
    @EnvironmentObject var store: AtlasStore
    @State private var tab = 0
    @Environment(\.accessibilityReduceMotion) var reduceMotion
    var body: some View {
        TabView(selection: $tab) {
            NavigationStack { CatalogView() }.tabItem { Label("Atlas", systemImage: "square.grid.3x3") }.tag(0)
            NavigationStack { DecksView() }.tabItem { Label(store.t("Meus decks", "My decks"), systemImage: "rectangle.stack") }.tag(1)
            NavigationStack { GuideView() }.tabItem { Label(store.t("Guia", "Guide"), systemImage: "book") }.tag(2)
            NavigationStack { AccountView() }.tabItem { Label(store.t("Conta", "Account"), systemImage: "person.crop.circle") }.tag(3)
        }.overlay { GlobalSoundtrack(tab:tab) }.animation(reduceMotion ? nil : .easeInOut(duration:0.22),value:tab).alert(store.message ?? "", isPresented: Binding(get: { store.message != nil }, set: { if !$0 { store.message = nil } })) { Button("OK") { store.message = nil } }
    }
}
struct HeroView: View {
    @EnvironmentObject var store: AtlasStore
    @Environment(\.accessibilityReduceMotion) var reduceMotion
    @State private var float = false
    var open: (Card) -> Void
    var body: some View {
        VStack(alignment: .leading, spacing: 18) {
            Text("DUEL ATLAS / SWIFT").font(.caption.monospaced()).tracking(3).foregroundStyle(accent)
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 12) {
                    Text(store.t("Seu próximo deck\ncomeça aqui.", "Your next deck\nstarts here.")).font(.system(size: 29, weight: .bold, design: .rounded))
                    Text(store.t("Conheça suas cartas. Crie sua estratégia.", "Know your cards. Build your strategy.")).font(.subheadline).foregroundStyle(.secondary)
                    Text("\(store.cards.count.formatted()) · PT / EN · 3D").font(.caption.bold()).foregroundStyle(accent)
                }
                Spacer(minLength: 0)
                ZStack {
                    ForEach(0..<2) { index in
                        Button { if let card = store.hero[index] { open(card) } } label: {
                            CardImage(card: store.hero[index]).frame(width: 92).rotation3DEffect(.degrees(index == 0 ? -15 : 13), axis: (x: 0,y: 1,z: 0)).rotationEffect(.degrees(index == 0 ? -12 : 12)).offset(x: index == 0 ? -24 : 20, y: float ? 10 : 0)
                        }.disabled(store.hero[index] == nil).accessibilityLabel("Home \(index+1)")
                    }
                }.frame(width: 140,height: 170)
            }
            Picker(store.t("Cartas da Home", "Home cards"), selection: $store.state.heroMode) {
                Text(store.t("Deck → recentes", "Deck → recents")).tag("auto")
                Text(store.t("Recentes", "Recent")).tag("recent")
                Text(store.t("Fixadas", "Pinned")).tag("custom")
            }.pickerStyle(.segmented)
        }.padding(20).background(LinearGradient(colors: [.purple.opacity(0.25),atlasBackground], startPoint: .topLeading, endPoint: .bottomTrailing),in: RoundedRectangle(cornerRadius: 24))
            .overlay(RoundedRectangle(cornerRadius: 24).stroke(.white.opacity(0.1)))
            .onAppear { if !reduceMotion { withAnimation(.easeInOut(duration: 3).repeatForever(autoreverses: true)) { float = true } } }
    }
}
struct CatalogView: View {
    @EnvironmentObject var store: AtlasStore
    @State private var query = ""
    @AppStorage("catalogSort") private var sortOrder = "name"
    @State private var category = ""
    @State private var restriction = ""
    @State private var modern = false
    @State private var onlyFavorites = false
    @State private var selected: Card?
    @State private var limit = 120
    var filtered: [Card] {
        let matching = store.cards.filter { card in
            card.matches(query) &&
            (category.isEmpty || card.type.contains(category)) && (modern || !restriction.isEmpty || !card.isModern) &&
            (!onlyFavorites || store.state.favorites.contains(card.id)) && (restriction.isEmpty || store.restriction(card.id) == restriction)
        }
        return CardOrdering.sorted(matching,by:sortOrder,language:store.state.language)
    }
    func open(_ card: Card) { store.viewed(card); store.cardOpen = true; selected = card }
    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                if query.isEmpty { HeroView(open: open) }
                Text(store.t("Atlas de cartas", "Card atlas")).font(.title.bold())
                HStack {
                    Picker(store.t("Categoria", "Category"), selection: $category) {
                        Text(store.t("Todas", "All")).tag("")
                        ForEach(["Monster","Spell Card","Trap Card","Fusion","Ritual","Synchro","XYZ","Pendulum","Link"],id: \.self) { Text(store.label($0)).tag($0) }
                    }
                    Spacer()
                    Picker("Grade / Grid", selection: $store.state.density) { ForEach(2...5,id: \.self) { Text("\($0) ▦").tag($0) } }.accessibilityIdentifier("density")
                }
                Picker(store.t("Ordenar por", "Sort by"),selection:$sortOrder) {
                    Text(store.t("Nome A–Z", "Name A–Z")).tag("name")
                    Text(store.t("Número crescente", "Number ascending")).tag("id-asc")
                    Text(store.t("Número decrescente", "Number descending")).tag("id-desc")
                    Text(store.t("Lançamento TCG: antigo → novo", "TCG release: oldest first")).tag("release-asc")
                    Text(store.t("Lançamento TCG: novo → antigo", "TCG release: newest first")).tag("release-desc")
                }
                Text(store.t("Número não indica cronologia. Primeiro lançamento TCG conhecido; sem data ao final.", "Numbers are not chronological. First known TCG release; undated cards last.")).font(.caption).foregroundStyle(.secondary)
                Toggle(store.t("Incluir Sincro e Xyz", "Include Synchro and Xyz"), isOn: $modern)
                HStack {
                    Toggle(store.t("Favoritas", "Favorites"), isOn: $onlyFavorites)
                    Picker("Banlist", selection: $restriction) {
                        Text(store.t("Sem filtro", "No filter")).tag("")
                        ForEach(["Forbidden","Limited","Semi-Limited"],id: \.self) { Text(store.label($0)).tag($0) }
                    }
                }
                NavigationLink(store.t("Lista de desejo e compras", "Wishlist and shopping")) { WishlistView() }
                Text("\(filtered.count) " + store.t("cartas encontradas", "cards found")).font(.caption).foregroundStyle(.secondary)
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(),spacing: 8),count: store.state.density), spacing: 16) {
                    ForEach(Array(filtered.prefix(limit))) { card in
                        VStack(alignment: .leading,spacing: 6) {
                            Button { open(card) } label: { CardImage(card: card) }.accessibilityIdentifier("card-\(card.id)")
                            Text(card.title(store.state.language)).font(.caption2).lineLimit(2).frame(height: 30,alignment: .topLeading)
                            HStack { Button { store.favorite(card) } label: { Image(systemName: store.state.favorites.contains(card.id) ? "heart.fill" : "heart") }; Spacer(); Button { store.add(card, section: "auto") } label: { Image(systemName: "plus.circle.fill") } }
                        }.padding(6).background(.white.opacity(0.035),in: RoundedRectangle(cornerRadius: 12))
                    }
                }
                if filtered.count > limit { Button(store.t("Carregar mais", "Load more")) { limit += 120 }.frame(maxWidth: .infinity) }
            }.padding(16)
        }.accessibilityIdentifier("catalog-scroll").scrollDismissesKeyboard(.immediately).background(atlasBackground).navigationTitle("Duel Atlas").navigationBarTitleDisplayMode(.inline)
            .searchable(text: $query,prompt: store.t("Nome, arquétipo ou ID", "Name, archetype or ID"))
            .onChange(of: query) { _,_ in limit = 120 }
            .toolbar { Button(store.state.language.uppercased()) { store.state.language = store.state.language == "pt" ? "en" : "pt" }.accessibilityIdentifier("language") }
            .sheet(item: $selected,onDismiss: { store.cardOpen = false }) { CardDetails(card: $0) }
    }
}
struct CardDetails: View {
    @EnvironmentObject var store: AtlasStore
    @Environment(\.dismiss) var dismiss
    @State var card: Card
    @State private var three = false
    @State private var original = false
    @State private var section = "auto"
    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading,spacing: 18) {
                    if three { ThreeCardView(card: card) } else { CardImage(card: card).frame(maxWidth: .infinity).frame(height: 360) }
                    Button(three ? store.t("Imagem 2D", "2D image") : store.t("Inspecionar em 3D", "Inspect in 3D")) { three.toggle() }.accessibilityIdentifier("toggle3D").frame(maxWidth: .infinity)
                    Text(store.label(card.type)).font(.caption.bold()).foregroundStyle(accent)
                    Text(card.title(store.state.language)).font(.largeTitle.bold())
                    Text("TCG: " + (card.tcg_date ?? store.t("data indisponível", "date unavailable"))).font(.caption).foregroundStyle(.secondary)
                    if store.state.language == "pt" { Text(card.name).font(.subheadline).foregroundStyle(.secondary) }
                    Text([card.attribute.map(store.label),card.race.map(store.label),card.level.map { "★ \($0)" }].compactMap { $0 }.joined(separator: " · "))
                    if let atk = card.atk { Text("ATK \(atk < 0 ? "?" : String(atk)) / DEF \(card.def.map { $0 < 0 ? "?" : String($0) } ?? "—")").bold() }
                    Picker("Texto", selection: $original) { Text(store.t("Resumo", "Summary")).tag(false); Text(store.t("Texto da carta", "Card text")).tag(true) }.pickerStyle(.segmented)
                    if !original, let summary = store.summaries[String(card.id)]?[store.state.language] {
                        Text(summary.text).font(.title3); Text(summary.watch).padding().background(.orange.opacity(0.12),in: RoundedRectangle(cornerRadius: 12))
                    } else {
                        if !original { Text(store.t("Resumo editorial indisponível; exibindo o efeito completo.", "No editorial summary; showing the full effect.")).font(.caption).foregroundStyle(.secondary) }
                        Text(card.effect(store.state.language)).textSelection(.enabled)
                    }
                    if store.state.language == "pt" {
                        Text(card.pt_source == "konami" ? "Texto em português da base oficial Konami." : card.pt_source == "machine" ? "Tradução automática complementar, não oficial. Confira o inglês original." : "Tradução complementar para consulta.").font(.caption).foregroundStyle(.secondary)
                        Text("A imagem mantém a impressão original em inglês.").font(.caption).foregroundStyle(.secondary)
                    }
                    HStack { ForEach(0..<2) { slot in Button(store.t("Destaque", "Highlight") + " \(slot+1)") { store.pin(card, slot: slot) }.buttonStyle(.bordered) } }
                    HStack { Button { store.favorite(card) } label: { Label(store.t("Favorita", "Favorite"),systemImage: store.state.favorites.contains(card.id) ? "heart.fill" : "heart") }; Spacer(); Text(store.label(store.restriction(card.id))).foregroundStyle(.orange) }
                    Text(store.t("Adicionar ao deck", "Add to deck")).font(.headline)
                    if !store.state.decks.isEmpty { Picker("Deck", selection: $store.state.activeID) { ForEach(store.state.decks) { Text($0.name).tag($0.id) } } }
                    Picker(store.t("Destino", "Destination"), selection: $section) { Text("Auto").tag("auto"); Text("Main").tag("main"); Text("Extra").tag("extra"); Text("Side").tag("side") }.pickerStyle(.segmented)
                    Button(store.t("Adicionar", "Add")) { store.add(card, section: section) }.buttonStyle(.borderedProminent).foregroundStyle(.black)
                    if card.catalog_only == true { Text(store.t("Carta de coleção: não pode ser usada em duelos oficiais. ID interno; arte indisponível.", "Collector card: cannot be used in official Duels. Internal ID; artwork unavailable.")).foregroundStyle(.orange) }
                    MarketView(ids: [card.id],card: card)
                    RecipeView(card: card) { related in card = related; store.viewed(related) }
                    Text(store.t("Cartas relacionadas", "Related cards")).font(.headline)
                    Text(store.t("Ligações por nomes citados no texto, nos dois sentidos.", "Links from names mentioned in either card's text.")).font(.caption).foregroundStyle(.secondary)
                    ForEach((store.relations[String(card.id)] ?? []).compactMap { store.map[$0] }) { related in Button(related.title(store.state.language) + " ↗") { card = related; store.viewed(related) } }
                }.padding(22)
            }.background(atlasBackground).navigationTitle(store.t("Ver carta", "Card details")).navigationBarTitleDisplayMode(.inline)
                .toolbar { Button(store.t("Fechar", "Close")) { dismiss() } }
        }
    }
}
struct DecksView: View {
    @EnvironmentObject var store: AtlasStore
    @State private var importing = false
    @State private var pendingDelete: String?
    var body: some View {
        List {
            Section {
                Button(store.t("Novo deck", "New deck")) { store.newDeck() }.accessibilityIdentifier("newDeck")
                Button(store.t("Importar JSON / YDK", "Import JSON / YDK")) { importing = true }
                ForEach(store.state.decks) { deck in
                    NavigationLink { DeckEditor(deckID: deck.id).onAppear { store.state.activeID = deck.id } } label: { Label("\(deck.name) · \(deck.main.count)/\(deck.extra.count)/\(deck.side.count)",systemImage: "rectangle.stack") }
                        .swipeActions { Button(role: .destructive) { pendingDelete = deck.id } label: { Image(systemName: "trash") } }
                }
            } footer: { Text(store.t("Novas instalações não incluem decks pessoais. Importe seu backup ou carregue sua conta.", "New installations have no personal presets. Import a backup or load your account.")) }
        }.scrollContentBackground(.hidden).background(atlasBackground).navigationTitle(store.t("Meus decks", "My decks"))
            .fileImporter(isPresented: $importing,allowedContentTypes: [.data,.json,.plainText]) { result in
                do { let url = try result.get(); let granted = url.startAccessingSecurityScopedResource(); defer { if granted { url.stopAccessingSecurityScopedResource() } }; try store.importText(String(contentsOf: url,encoding: .utf8)) } catch { store.message = error.localizedDescription }
            }
            .confirmationDialog(store.t("Excluir este deck local? A nuvem não será apagada.", "Delete this local deck? Cloud copy is kept."),isPresented: Binding(get: { pendingDelete != nil },set: { if !$0 { pendingDelete = nil } })) {
                Button(store.t("Excluir", "Delete"),role: .destructive) { store.state.decks.removeAll { $0.id == pendingDelete }; if store.state.activeID == pendingDelete { store.state.activeID = store.state.decks.first?.id ?? "" }; pendingDelete = nil }
            }
    }
}
struct DeckEditor: View {
    @EnvironmentObject var store: AtlasStore
    let deckID: String
    @State private var section = "main"
    var index: Int? { store.state.decks.firstIndex { $0.id == deckID } }
    var body: some View {
        List {
            if let index {
                let deck = store.state.decks[index]
                TextField("Nome / Name",text: $store.state.decks[index].name).onChange(of: store.state.decks[index].name) { _,value in if value.count > 100 { store.state.decks[index].name = String(value.prefix(100)) } }
                Picker("Formato / Format",selection: $store.state.decks[index].format) { Text("Casual").tag("casual"); Text("TCG Advanced").tag("advanced"); Text("Traditional").tag("traditional") }
                Text("Main \(deck.main.count)/60 · Extra \(deck.extra.count)/15 · Side \(deck.side.count)/15").font(.subheadline)
                Picker("Seção / Section",selection: $section) { Text("Main").tag("main"); Text("Extra").tag("extra"); Text("Side").tag("side") }.pickerStyle(.segmented)
                ForEach(Array(Set(deck[section])).sorted(),id: \.self) { id in
                    if let card = store.map[id] {
                        HStack { CardImage(card: card).frame(width: 42); Text(card.title(store.state.language)); Spacer(); Text("×\(deck[section].filter { $0 == id }.count)"); Button { store.remove(id, section: section, deckID: deckID) } label: { Image(systemName: "minus.circle") }.buttonStyle(.borderless) }
                    }
                }
                Section(store.t("Visão do deck", "Deck overview")) {
                    ForEach(store.warnings(deck),id: \.self) { Text($0).foregroundStyle(.orange) }
                    Text(store.t("Avisos de restrição TCG; o formato casual preserva sua lista. O editor não determina toda a legalidade competitiva.", "TCG restriction warnings; casual preserves your list. This is not a full tournament legality engine.")).font(.caption)
                    if let url = URL(string: store.banlist?.source ?? "") { Link(store.banlist?.title ?? "Konami",destination: url) }
                }
                ExportFileButton(text: DeckRules.ydk(deck), filename: "DuelAtlas.ydk")
                MarketView(ids: deck.all)
                ExportFileButton(text: String(data: (try? JSONEncoder().encode(deck)) ?? Data(), encoding: .utf8) ?? "", filename: "DuelAtlas.json")
                Button(store.t("Duplicar", "Duplicate")) { var copy = deck; copy.id = UUID().uuidString; copy.name += " (2)"; store.state.decks.append(copy) }
                if store.user != nil { Button(store.t("Salvar na nuvem", "Save to cloud")) { store.state.activeID = deckID; store.saveCloud() }.disabled(store.busy) }
            }
        }.scrollContentBackground(.hidden).background(atlasBackground).navigationTitle(store.t("Editar deck", "Deck editor"))
    }
}
struct AccountView: View {
    @EnvironmentObject var store: AtlasStore
    var body: some View {
        Form {
            Section(store.t("Música e efeitos", "Music and effects")) { CardMusicControls() }
            Section("PT / EN") { Picker("Idioma / Language",selection: $store.state.language) { Text("Português").tag("pt"); Text("English").tag("en") } }
            Section("Firebase") {
                if let user = store.user {
                    Text(user.email ?? store.t("Visitante anônimo", "Anonymous guest"))
                    Button(store.t("Carregar decks da nuvem", "Load cloud decks")) { store.loadCloud() }
                    if user.isAnonymous { Button(store.t("Vincular Google", "Link Google")) { store.google() } }
                    Button(store.t("Sair", "Sign out")) { store.logout() }
                } else {
                    Button(store.t("Entrar com Google", "Sign in with Google")) { store.google() }
                    Button(store.t("Continuar como visitante", "Continue as guest")) { store.guest() }
                }
                if store.busy { ProgressView() }
            }.disabled(store.busy)
            Section(store.t("Backup local", "Local backup")) {
                ExportFileButton(text: String(data: (try? JSONEncoder().encode(store.state.decks)) ?? Data(),encoding: .utf8) ?? "[]", filename: "DuelAtlas-backup.json")
                Text(store.t("Salve um backup antes de reinstalar ou trocar de assinatura. O app Swift mantém uma coleção própria; importe seus decks do app anterior.", "Back up before reinstalling or changing signing. Swift has its own collection; import your previous decks.")).font(.caption)
            }
            Section { Text("Duel Atlas Swift 2.0 · SwiftUI / SceneKit"); Text(store.t("Projeto de fã independente, não afiliado à Konami.", "Independent fan project, not affiliated with Konami.")).font(.caption) }
        }.navigationTitle(store.t("Conta e preferências", "Account & settings"))
    }
}
struct GuideView: View {
    @EnvironmentObject var store: AtlasStore
    var body: some View {
        List {
            Section(store.t("Estrutura do deck", "Deck structure")) { Text(store.t("Main: 40–60. Extra: até 15 monstros de Fusão, Sincro, Xyz ou Link (incluindo híbridos). Side: até 15. Máximo de 3 cópias entre as três seções, sujeito à banlist.", "Main: 40–60. Extra: up to 15 Fusion, Synchro, Xyz or Link monsters (including hybrids). Side: up to 15. Maximum 3 copies across all sections, subject to the banlist.")) }
            Section(store.t("Ritual e Pêndulo", "Ritual & Pendulum")) { Text(store.t("Rituais começam no Main, não no Extra. Pêndulos comuns também começam no Main; híbridos Fusão/Sincro/Xyz pertencem ao Extra. Consulte as cartas relacionadas para materiais e magias citadas.", "Rituals start in Main, not Extra. Ordinary Pendulums also start in Main; Fusion/Synchro/Xyz hybrids belong in Extra. Related cards link named materials and spells.")) }
            Section(store.t("Formatos", "Formats")) { Text("TCG Advanced · Traditional · OCG · Genesys · Speed Duel · Rush Duel · Casual"); Text(store.t("As regras e listas variam entre formatos e regiões. Este catálogo é um snapshot independente TCG/OCG e não inclui Rush Duel.", "Rules and lists differ by format and region. This is an independent TCG/OCG snapshot, excluding Rush Duel.")) }
            Link(store.t("Regras oficiais Konami", "Official Konami rules"),destination: URL(string:"https://www.yugioh-card.com/en/rulebook/")!)
            if let url = URL(string: store.banlist?.source ?? "") { Link(store.banlist?.title ?? "Banlist",destination:url) }
        }.navigationTitle(store.t("Guia de duelo", "Duel guide"))
    }
}

private struct SharedFile: Identifiable { let id = UUID(); let url: URL }
private struct FileShareView: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> UIActivityViewController { UIActivityViewController(activityItems: [url], applicationActivities: nil) }
    func updateUIViewController(_ controller: UIActivityViewController, context: Context) {}
}
struct ExportFileButton: View {
    @EnvironmentObject var store: AtlasStore
    let text: String
    let filename: String
    @State private var share: SharedFile?
    var body: some View {
        Button { do {
            let folder = URL.temporaryDirectory.appending(path: UUID().uuidString)
            try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
            let url = folder.appending(path: filename)
            try text.write(to: url, atomically: true, encoding: .utf8)
            share = SharedFile(url: url)
        } catch { store.message = error.localizedDescription } } label: { Label(filename,systemImage: "square.and.arrow.up") }
        .sheet(item: $share) { FileShareView(url: $0.url) }
    }
}
