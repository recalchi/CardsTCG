import SwiftUI
import SceneKit

@MainActor final class Artwork: ObservableObject {
    @Published var image: UIImage?
    static let cache = NSCache<NSNumber, UIImage>()
    func load(_ id: Int?) async {
        guard let id else { image = UIImage(named: "card-back"); return }
        image = nil
        if let cached = Self.cache.object(forKey: NSNumber(value: id)) { image = cached; return }
        if let url = Bundle.main.url(forResource: String(id), withExtension: "jpg"), let local = UIImage(contentsOfFile: url.path) { image = local; return }
        do {
            let url = URL(string: "https://tcg-yugioh.web.app/art/\(id).webp")!
            let (data,response) = try await URLSession.shared.data(from: url)
            guard (response as? HTTPURLResponse)?.statusCode == 200, let result = UIImage(data: data), !Task.isCancelled else { return }
            Self.cache.totalCostLimit = 48 * 1024 * 1024
            Self.cache.setObject(result, forKey: NSNumber(value: id), cost: Int(result.size.width * result.size.height * 4)); image = result
        } catch { /* Keep the named placeholder; an offline miss must not hide the card. */ }
    }
}
struct CardImage: View {
    let card: Card?
    @StateObject private var art = Artwork()
    var body: some View {
        Group {
            if let image = art.image { Image(uiImage: image).resizable().scaledToFit() }
            else { ZStack { RoundedRectangle(cornerRadius: 8).fill(.purple.opacity(0.16)); VStack { Image(systemName: "rectangle.stack"); Text(card?.name_pt ?? card?.name ?? "DUEL ATLAS").font(.caption2).multilineTextAlignment(.center) }.padding(6) }.aspectRatio(0.686, contentMode: .fit) }
        }.clipShape(RoundedRectangle(cornerRadius: 7)).task(id: card?.id) { await art.load(card?.id) }
    }
}
struct CardObject: UIViewRepresentable {
    let image: UIImage?
    let flipped: Bool
    func makeUIView(context: Context) -> SCNView {
        let view = SCNView(); let scene = SCNScene(); view.scene = scene
        view.backgroundColor = .clear; view.allowsCameraControl = true; view.autoenablesDefaultLighting = true
        let camera = SCNNode(); camera.camera = SCNCamera(); camera.position = SCNVector3(0,0,5.5); scene.rootNode.addChildNode(camera)
        let box = SCNBox(width: 2, height: 2.92, length: 0.025, chamferRadius: 0.014)
        let card = SCNNode(geometry: box); card.name = "card"; scene.rootNode.addChildNode(card)
        let seal = SCNNode(geometry: SCNBox(width: 0.13, height: 0.13, length: 0.004, chamferRadius: 0))
        seal.geometry?.firstMaterial?.diffuse.contents = UIColor.systemYellow; seal.geometry?.firstMaterial?.metalness.contents = 1.0
        seal.position = SCNVector3(0.87,-1.32,0.018); card.addChildNode(seal)
        let brand = SCNText(string: "DUEL ATLAS", extrusionDepth: 0.001); brand.font = .systemFont(ofSize: 0.1)
        brand.firstMaterial?.diffuse.contents = UIColor.white.withAlphaComponent(0.65)
        let watermark = SCNNode(geometry: brand); watermark.eulerAngles.y = .pi; watermark.position = SCNVector3(0.37,-1.35,-0.018); card.addChildNode(watermark)
        return view
    }
    func updateUIView(_ view: SCNView, context: Context) {
        guard let card = view.scene?.rootNode.childNode(withName: "card", recursively: false) else { return }
        let front = SCNMaterial(); front.diffuse.contents = image ?? UIImage(named: "card-back"); front.lightingModel = .constant
        let back = SCNMaterial(); back.diffuse.contents = UIImage(named: "card-back"); back.lightingModel = .constant
        let edge = SCNMaterial(); edge.diffuse.contents = UIColor.systemGray; edge.metalness.contents = 0.7
        card.geometry?.materials = [front,edge,back,edge,edge,edge]
        SCNTransaction.begin(); SCNTransaction.animationDuration = UIAccessibility.isReduceMotionEnabled ? 0 : 0.5
        card.eulerAngles.y = flipped ? .pi : 0; SCNTransaction.commit()
    }
}
struct ThreeCardView: View {
    let card: Card
    @StateObject private var art = Artwork()
    @State private var flipped = false
    var body: some View {
        VStack { CardObject(image: art.image, flipped: flipped).frame(height: 390).accessibilityIdentifier("card3D")
            Button("↻ Frente / Verso · Front / Back") { flipped.toggle() }
            Text("Arraste para girar · Pinça para zoom / Drag to rotate · Pinch to zoom").font(.caption).foregroundStyle(.secondary)
        }.task(id: card.id) { await art.load(card.id) }
    }
}
