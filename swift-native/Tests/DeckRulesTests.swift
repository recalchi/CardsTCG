import XCTest
import AVFoundation
@testable import DuelAtlasSwift
final class DeckRulesTests: XCTestCase {
    let normal = Card(id: 1,name: "Normal",type: "Normal Monster",desc: "Text")
    let fusion = Card(id: 2,name: "Fusion",type: "Fusion Monster",desc: "Text")
    func testExtraTypesAndRitualDestination() throws {
        XCTAssertThrowsError(try DeckRules.add(normal,to: Deck(),section: "extra"))
        XCTAssertThrowsError(try DeckRules.add(fusion,to: Deck(),section: "main"))
        XCTAssertEqual(try DeckRules.add(fusion,to: Deck(),section: "extra").extra,[2])
        for type in ["Synchro Monster","XYZ Pendulum Effect Monster","Link Monster"] { XCTAssertTrue(Card(id:3,name:"",type:type,desc:"").isExtra) }
        XCTAssertFalse(Card(id:3,name:"",type:"Ritual Monster",desc:"").isExtra)
    }
    func testCopyLimitAcrossAllSections() throws {
        var d = Deck(); d.main = [1,1]; d.side = [1]
        XCTAssertThrowsError(try DeckRules.add(normal,to:d,section:"side"))
    }
    func testSectionLimits() throws {
        var d = Deck(); d.extra = Array(10..<25); d.main = Array(100..<160); d.side = Array(30..<45)
        XCTAssertThrowsError(try DeckRules.add(fusion,to:d,section:"extra"))
        XCTAssertThrowsError(try DeckRules.add(normal,to:d,section:"main"))
        XCTAssertThrowsError(try DeckRules.add(normal,to:d,section:"side"))
    }
    func testYDKRoundTripAndInvalidInput() throws {
        var d = Deck(); d.main = [1,1]; d.extra = [2]; d.side = [1]
        let parsed = try DeckRules.parseYDK(DeckRules.ydk(d),cards:[1:normal,2:fusion])
        XCTAssertEqual(parsed.main,d.main); XCTAssertEqual(parsed.extra,d.extra); XCTAssertEqual(parsed.side,d.side)
        XCTAssertThrowsError(try DeckRules.parseYDK("#main\n999",cards:[1:normal]))
        XCTAssertThrowsError(try DeckRules.parseYDK("#extra\n1",cards:[1:normal]))
    }
    func testReleaseOrderIsNotPasscodeOrder() {
        var a = normal; a.tcg_date = "2020-01-01"
        var b = fusion; b.tcg_date = "2001-01-01"
        XCTAssertEqual(CardOrdering.sorted([a,b],by:"release-asc",language:"en").map { $0.id },[2,1])
        XCTAssertEqual(CardOrdering.sorted([a,b],by:"id-asc",language:"en").map { $0.id },[1,2])
    }
    @MainActor func testCollectorSearchRecipesAndMusic() async throws {
        let path = URL.temporaryDirectory.appending(path: UUID().uuidString)
        let store = AtlasStore(storage: path)
        let soul = try XCTUnwrap(store.map[5758500])
        XCTAssertTrue(soul.matches("Liberação das Almas"))
        XCTAssertTrue(soul.matches("05758500"))
        XCTAssertTrue(soul.matches("MRD-PT058"))
        XCTAssertEqual(soul.passcode,"05758500")
        let collector = try XCTUnwrap(store.map[1000005297])
        XCTAssertThrowsError(try DeckRules.add(collector,to:Deck(),section:"main"))
        XCTAssertTrue(store.recipes["23995348"]?.materials?.contains(89631139) == true)
        XCTAssertNotNil(Bundle.main.url(forResource:"atlas-card-room",withExtension:"wav"))
        for file in ["password","input-name","duel-ground","pharaoh-palace"] {
            let url = try XCTUnwrap(Bundle.main.url(forResource:file,withExtension:"mp3"))
            let player = try AVAudioPlayer(contentsOf:url)
            XCTAssertTrue(player.prepareToPlay())
            XCTAssertGreaterThan(player.duration,170)
        }
        let market = MarketStore()
        market.snapshot.entries["1"] = ["tcgplayer_price":"2","cardmarket_price":"0"]
        XCTAssertEqual(market.price(1,vendor:vendors[0],currency:"USD"),2)
        XCTAssertNil(market.price(1,vendor:vendors[1],currency:"EUR"))
        XCTAssertNil(market.price(1,vendor:vendors[0],currency:"BRL"))
    }
    @MainActor func testCatalogHomeAndPersistence() async throws {
        let path = URL.temporaryDirectory.appending(path:UUID().uuidString)
        defer { try? FileManager.default.removeItem(at:path) }
        let store = AtlasStore(storage:path)
        XCTAssertEqual(store.cards.count,14713)
        XCTAssertTrue(store.cards.allSatisfy { !($0.name_pt ?? "").isEmpty && !($0.desc_pt ?? "").isEmpty })
        let ra = try XCTUnwrap(store.map[10000010]); let jinzo = try XCTUnwrap(store.map[77585513])
        store.viewed(ra); store.viewed(jinzo)
        XCTAssertEqual(store.hero.compactMap { $0?.id },[jinzo.id,ra.id])
        store.newDeck(); store.add(ra,section:"auto")
        XCTAssertEqual(store.hero[0]?.id,ra.id)
        store.pin(jinzo,slot:1); XCTAssertEqual(store.hero[1]?.id,jinzo.id)
        let restored = AtlasStore(storage:path)
        XCTAssertEqual(restored.state.decks.first?.main,[ra.id]); XCTAssertEqual(restored.state.pins[1],jinzo.id)
    }
}
