/*
 Extraction de frames d'une vidéo en JPEG (macOS, sans ffmpeg).
 Usage : swift tools/extract-frames.swift <video.mp4> <dossier-sortie> <nb-frames> [largeur-max]
 Exemple : swift tools/extract-frames.swift assets/video/experience-cockpit.mp4 assets/img/seq/cockpit 64 1280
*/
import AVFoundation
import AppKit

let args = CommandLine.arguments
guard args.count >= 4 else {
  print("Usage: swift extract-frames.swift <video> <outDir> <count> [maxWidth]")
  exit(1)
}
let videoURL = URL(fileURLWithPath: args[1])
let outDir = args[2]
let count = Int(args[3]) ?? 64
let maxWidth = args.count > 4 ? (Int(args[4]) ?? 1280) : 1280

try? FileManager.default.createDirectory(atPath: outDir, withIntermediateDirectories: true)

let asset = AVURLAsset(url: videoURL)
let gen = AVAssetImageGenerator(asset: asset)
gen.appliesPreferredTrackTransform = true
gen.maximumSize = CGSize(width: maxWidth, height: 0)
gen.requestedTimeToleranceBefore = .zero
gen.requestedTimeToleranceAfter = .zero

let duration = CMTimeGetSeconds(asset.duration)
guard duration > 0 else { print("Durée vidéo invalide"); exit(1) }

for i in 0..<count {
  let seconds = duration * Double(i) / Double(max(count - 1, 1)) * 0.998
  let time = CMTime(seconds: seconds, preferredTimescale: 600)
  do {
    let cg = try gen.copyCGImage(at: time, actualTime: nil)
    let rep = NSBitmapImageRep(cgImage: cg)
    guard let data = rep.representation(using: .jpeg, properties: [.compressionFactor: 0.72]) else {
      print("Encodage JPEG impossible frame \(i)"); exit(1)
    }
    let path = String(format: "%@/frame_%03d.jpg", outDir, i)
    try data.write(to: URL(fileURLWithPath: path))
  } catch {
    print("Erreur frame \(i): \(error.localizedDescription)")
    exit(1)
  }
}
print("OK — \(count) frames extraites dans \(outDir)")
