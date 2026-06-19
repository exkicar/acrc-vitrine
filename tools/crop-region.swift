// Recadre une région d'une image. Usage: swift crop-region.swift in out x y w h
import AppKit
let a = CommandLine.arguments
guard a.count >= 7, let x = Int(a[3]), let y = Int(a[4]), let w = Int(a[5]), let h = Int(a[6]) else {
  print("usage: in out x y w h"); exit(1)
}
guard let img = NSImage(contentsOfFile: a[1]),
      let tiff = img.tiffRepresentation,
      let rep = NSBitmapImageRep(data: tiff),
      let cg = rep.cgImage else { print("load fail"); exit(1) }
let rect = CGRect(x: x, y: y, width: w, height: h)
guard let cropped = cg.cropping(to: rect) else { print("crop fail"); exit(1) }
let out = NSBitmapImageRep(cgImage: cropped)
guard let data = out.representation(using: .png, properties: [:]) else { print("encode fail"); exit(1) }
try! data.write(to: URL(fileURLWithPath: a[2]))
print("ok \(cropped.width)x\(cropped.height)")
