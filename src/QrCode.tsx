/* QR Code version 1, error correction L, byte mode, mask 0. */
function multiply(x: number, y: number) {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z
}
function qrMatrix(value: string): boolean[][] {
  const bytes = new TextEncoder().encode(value)
  if (bytes.length > 17) throw new Error('QR terlalu panjang')
  const bits: number[] = []
  const append = (n: number, count: number) => { for (let i = count - 1; i >= 0; i--) bits.push((n >>> i) & 1) }
  append(4, 4); append(bytes.length, 8)
  bytes.forEach(b => append(b, 8))
  append(0, Math.min(4, 152 - bits.length))
  while (bits.length % 8) bits.push(0)
  const data: number[] = []
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a,b) => (a << 1) | b, 0))
  for (let pad = 0; data.length < 19; pad++) data.push(pad % 2 ? 0x11 : 0xec)
  let generator = [1]
  let root = 1
  for (let i = 0; i < 7; i++) {
    const next = Array<number>(generator.length + 1).fill(0)
    generator.forEach((c,j) => { next[j] ^= c; next[j+1] ^= multiply(c,root) })
    generator = next; root = multiply(root, 2)
  }
  const remainder = [...data, ...Array<number>(7).fill(0)]
  for (let i = 0; i < data.length; i++) {
    const factor = remainder[i]
    for (let j = 0; j < generator.length; j++) remainder[i+j] ^= multiply(generator[j], factor)
  }
  const stream: number[] = []
  for (const b of [...data, ...remainder.slice(-7)]) for (let i = 7; i >= 0; i--) stream.push((b >>> i) & 1)
  const size = 21
  const cells = Array.from({ length: size }, () => Array<boolean>(size).fill(false))
  const fixed = Array.from({ length: size }, () => Array<boolean>(size).fill(false))
  const put = (x: number, y: number, dark: boolean) => {
    if (x >= 0 && x < size && y >= 0 && y < size) { cells[y][x] = dark; fixed[y][x] = true }
  }
  for (let i = 0; i < size; i++) { put(6,i,i % 2 === 0); put(i,6,i % 2 === 0) }
  for (const [cx,cy] of [[3,3],[17,3],[3,17]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const d = Math.max(Math.abs(dx),Math.abs(dy))
      put(cx+dx,cy+dy,d !== 2 && d !== 4)
    }
  }
  const format = 0x77c4
  const f = (i: number) => ((format >>> i) & 1) !== 0
  for (let i = 0; i <= 5; i++) put(8,i,f(i))
  put(8,7,f(6)); put(8,8,f(7)); put(7,8,f(8))
  for (let i = 9; i < 15; i++) put(14-i,8,f(i))
  for (let i = 0; i < 8; i++) put(size-1-i,8,f(i))
  for (let i = 8; i < 15; i++) put(8,size-15+i,f(i))
  put(8,size-8,true)
  let index = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vertical = 0; vertical < size; vertical++) {
      const y = ((right + 1) & 2) === 0 ? size - 1 - vertical : vertical
      for (let j = 0; j < 2; j++) {
        const x = right - j
        if (!fixed[y][x]) { cells[y][x] = Boolean((stream[index++] || 0) ^ ((x+y) % 2 === 0 ? 1 : 0)) }
      }
    }
  }
  return cells
}
export function QrCode({ value }: { value: string }) {
  const matrix = qrMatrix(value)
  const d = matrix.flatMap((row,y) => row.map((dark,x) => dark ? `M${x+4} ${y+4}h1v1h-1z` : '')).join('')
  return <svg viewBox="0 0 29 29" role="img" aria-label={`QR kode ${value}`} shapeRendering="crispEdges"><rect width="29" height="29" fill="white"/><path d={d} fill="#141832"/></svg>
}
