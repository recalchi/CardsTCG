import XCTest
final class AtlasUITests: XCTestCase {
    func testCatalogDetailAnd3D() {
        let app = XCUIApplication(); app.launchArguments = ["--reset-test-state"]; app.launch()
        XCTAssertTrue(app.navigationBars["Duel Atlas"].waitForExistence(timeout:30))
        app.swipeDown()
        let search = app.searchFields.firstMatch
        XCTAssertTrue(search.waitForExistence(timeout:10)); search.tap(); search.typeText("10000010\n")
        let card = app.buttons["card-10000010"]
        XCTAssertTrue(card.waitForExistence(timeout:20))
        XCTAssertTrue(card.waitForExistence(timeout:10)); card.tap()
        let toggle = app.buttons["toggle3D"]
        if !toggle.isHittable { app.swipeUp() }
        XCTAssertTrue(toggle.waitForExistence(timeout:10)); toggle.tap()
        XCTAssertTrue(app.buttons["Imagem 2D"].waitForExistence(timeout:10))
        let shot = XCTAttachment(screenshot:app.screenshot());shot.name="native-card-3d";shot.lifetime = .keepAlways;add(shot)
    }
    func testDeckPersistenceAndEnglish() {
        let app = XCUIApplication(); app.launchArguments = ["--reset-test-state"]; app.launch()
        app.tabBars.buttons["Meus decks"].tap(); app.buttons["newDeck"].tap()
        XCTAssertTrue(app.staticTexts["Meu deck · 0/0/0"].waitForExistence(timeout:10))
        app.terminate(); app.launchArguments = []; app.launch(); app.tabBars.buttons["Meus decks"].tap()
        XCTAssertTrue(app.staticTexts["Meu deck · 0/0/0"].waitForExistence(timeout:10))
        app.tabBars.buttons["Atlas"].tap();app.buttons["language"].tap()
        XCTAssertTrue(app.tabBars.buttons["My decks"].exists)
    }
}
