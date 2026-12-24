/** Encodes mono float samples as a 16-bit PCM WAV file. */
export function encodeWav(samples: Float32Array, sampleRate: number): Uint8Array {
  const bytesPerSample = 2
  const dataSize = samples.length * bytesPerSample
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  const writeAscii = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i))
  }

  writeAscii(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeAscii(8, 'WAVE')
  writeAscii(12, 'fmt ')
  view.setUint32(16, 16, true) // fmt chunk size
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * bytesPerSample, true) // byte rate
  view.setUint16(32, bytesPerSample, true) // block align
  view.setUint16(34, 16, true) // bits per sample
  writeAscii(36, 'data')
  view.setUint32(40, dataSize, true)

  samples.forEach((sample, i) => {
    const clamped = Math.max(-1, Math.min(1, sample))
    view.setInt16(44 + i * bytesPerSample, Math.round(clamped * 0x7fff), true)
  })

  return new Uint8Array(buffer)
}

/** Decodes the files written by `encodeWav` (mono, 16-bit PCM, 44-byte header). */
export function decodeWav(bytes: Uint8Array): { samples: Float32Array; sampleRate: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const isPcm16Mono =
    bytes.byteLength >= 44 &&
    view.getUint32(0) === 0x52494646 && // "RIFF"
    view.getUint32(36) === 0x64617461 && // "data", right after a plain fmt chunk
    view.getUint16(20, true) === 1 &&
    view.getUint16(22, true) === 1 &&
    view.getUint16(34, true) === 16
  if (!isPcm16Mono) throw new Error('decodeWav: expected a mono 16-bit PCM WAV')
  const count = Math.floor(Math.min(view.getUint32(40, true), bytes.byteLength - 44) / 2)
  const samples = Float32Array.from(
    { length: count },
    (_, i) => view.getInt16(44 + i * 2, true) / 0x7fff,
  )
  return { samples, sampleRate: view.getUint32(24, true) }
}
