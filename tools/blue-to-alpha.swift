// Rend transparent le fond bleu nuit, garde le doré intact (accès direct buffer RGBA).
// Usage: swift blue-to-alpha.swift in out
import AppKit
import CoreGraphics
let a = CommandLine.arguments
guard a.count >= 3, let img = NSImage(contentsOfFile: a[1]),
      let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print("load fail"); exit(1) }
let w = cg.width, h = cg.height
let cs = CGColorSpaceCreateDeviceRGB()
var buf = [UInt8](repeating: 0, count: w*h*4)
guard let ctx = CGContext(data: &buf, width: w, height: h, bitsPerComponent: 8,
   bytesPerRow: w*4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { print("ctx fail"); exit(1) }
ctx.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
for i in stride(from: 0, to: buf.count, by: 4) {
  let r = Int(buf[i]), g = Int(buf[i+1]), b = Int(buf[i+2])
  let goldness = (r - b) + (g - b)        // >0 doré, <=0 bleu nuit
  var alpha: Int
  if goldness <= 8 { alpha = 0 }
  else if goldness >= 40 { alpha = 255 }
  else { alpha = (goldness - 8) * 255 / 32 }
  // premultiplied: applique alpha aux canaux
  buf[i]   = UInt8(r * alpha / 255)
  buf[i+1] = UInt8(g * alpha / 255)
  buf[i+2] = UInt8(b * alpha / 255)
  buf[i+3] = UInt8(alpha)
}
guard let outCg = ctx.makeImage() else { print("make fail"); exit(1) }
let rep = NSBitmapImageRep(cgImage: outCg)
let data = rep.representation(using: .png, properties: [:])!
try! data.write(to: URL(fileURLWithPath: a[2]))
print("ok \(w)x\(h)")
