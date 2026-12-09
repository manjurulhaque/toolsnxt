import {
  ColorMode,
  DitherAlgorithm,
  EdgeMode,
  MonospaceFont,
  TerminalTheme,
  Tone,
} from "./ascii-export"

export type SamplePreset = {
  id: string
  title: string
  subtitle: string
  category: string
  badge: string
  badgeColor: string
  description: string
  dataUrl: string
  width: number
  height: number
  recommended: {
    width?: string
    tone?: Tone
    colorMode?: ColorMode
    terminalTheme?: TerminalTheme
    fontFamily?: MonospaceFont
    dither?: DitherAlgorithm
    edgeMode?: EdgeMode
    edgeThreshold?: number
    brailleThreshold?: number
    contrast?: string
    brightness?: number
    gamma?: number
    sharpen?: number
    invert?: boolean
    crtScanlines?: boolean
    crtGlow?: boolean
  }
}

// 1. Cyberpunk Neon Samurai SVG
const CYBERPUNK_SAMURAI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#090914" />
      <stop offset="50%" stop-color="#140b24" />
      <stop offset="100%" stop-color="#04020a" />
    </linearGradient>
    <linearGradient id="neonCyan" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#00f0ff" />
      <stop offset="100%" stop-color="#7000ff" />
    </linearGradient>
    <linearGradient id="neonPink" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stop-color="#ff0055" />
      <stop offset="100%" stop-color="#ff9900" />
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="45%" r="45%">
      <stop offset="0%" stop-color="#ff0077" stop-opacity="0.35" />
      <stop offset="60%" stop-color="#00f0ff" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#221538" stroke-width="0.8" />
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#bgGrad)" />
  <rect width="100%" height="100%" fill="url(#grid)" opacity="0.6" />
  <circle cx="200" cy="150" r="130" fill="url(#glow)" />
  <circle cx="200" cy="150" r="95" fill="none" stroke="#ff0077" stroke-width="1.5" stroke-dasharray="8 6" opacity="0.6" />
  <circle cx="200" cy="150" r="115" fill="none" stroke="#00f0ff" stroke-width="1" stroke-dasharray="14 10" opacity="0.4" />
  <!-- Samurai Mask Kabuto Crest -->
  <path d="M 120 70 Q 200 110 280 70 Q 240 140 200 135 Q 160 140 120 70 Z" fill="url(#neonPink)" />
  <path d="M 195 40 L 205 40 L 208 120 L 192 120 Z" fill="#ffd700" />
  <polygon points="200,25 212,50 188,50" fill="#00f0ff" />
  <!-- Helmet Dome -->
  <path d="M 130 115 Q 200 70 270 115 L 265 170 Q 200 190 135 170 Z" fill="#18182b" stroke="#7000ff" stroke-width="3" />
  <!-- Glowing Cybernetic Visor -->
  <path d="M 145 145 L 255 145 L 245 175 L 155 175 Z" fill="#030014" stroke="#00f0ff" stroke-width="3" />
  <line x1="150" y1="160" x2="250" y2="160" stroke="#00f0ff" stroke-width="4" stroke-linecap="round" />
  <line x1="160" y1="160" x2="240" y2="160" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" />
  <!-- Menpo Face Guard -->
  <path d="M 148 180 L 252 180 L 240 245 L 200 270 L 160 245 Z" fill="#0f0d1f" stroke="#ff0055" stroke-width="2.5" />
  <!-- Respiration Vent Slits -->
  <line x1="180" y1="215" x2="220" y2="215" stroke="#00f0ff" stroke-width="2" />
  <line x1="175" y1="225" x2="225" y2="225" stroke="#00f0ff" stroke-width="2" />
  <line x1="182" y1="235" x2="218" y2="235" stroke="#00f0ff" stroke-width="2" />
  <polygon points="190,250 210,250 200,260" fill="#ffd700" />
  <!-- Shoulder Guards & Cables -->
  <path d="M 90 270 Q 150 230 160 270 L 130 320 L 70 320 Z" fill="#1b122e" stroke="#00f0ff" stroke-width="1.5" />
  <path d="M 310 270 Q 250 230 240 270 L 270 320 L 330 320 Z" fill="#1b122e" stroke="#00f0ff" stroke-width="1.5" />
  <!-- Neon Circuit Traces -->
  <path d="M 60 120 L 110 120 L 130 150" fill="none" stroke="#00f0ff" stroke-width="1.5" stroke-dasharray="4 4" />
  <circle cx="60" cy="120" r="3" fill="#00f0ff" />
  <path d="M 340 120 L 290 120 L 270 150" fill="none" stroke="#ff0055" stroke-width="1.5" stroke-dasharray="4 4" />
  <circle cx="340" cy="120" r="3" fill="#ff0055" />
  <!-- Kanji / Code Accent -->
  <text x="325" y="80" font-family="monospace" font-size="12" fill="#00f0ff" opacity="0.8">サイバー</text>
  <text x="30" y="80" font-family="monospace" font-size="12" fill="#ff0055" opacity="0.8">武士道</text>
</svg>`

// 2. Retro 1982 BBS Mascot SVG
const RETRO_MASCOT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
  <defs>
    <radialGradient id="crtGlow" cx="50%" cy="40%" r="50%">
      <stop offset="0%" stop-color="#22c55e" stop-opacity="0.25" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#050805" />
  <circle cx="200" cy="130" r="120" fill="url(#crtGlow)" />
  <!-- Computer Case Outer -->
  <rect x="80" y="40" width="240" height="190" rx="18" fill="#142614" stroke="#22c55e" stroke-width="4" />
  <!-- CRT Screen Inset -->
  <rect x="105" y="60" width="190" height="135" rx="14" fill="#031203" stroke="#16a34a" stroke-width="3" />
  <!-- Scanline lines on CRT -->
  <line x1="105" y1="85" x2="295" y2="85" stroke="#22c55e" stroke-width="0.7" opacity="0.3" />
  <line x1="105" y1="110" x2="295" y2="110" stroke="#22c55e" stroke-width="0.7" opacity="0.3" />
  <line x1="105" y1="135" x2="295" y2="135" stroke="#22c55e" stroke-width="0.7" opacity="0.3" />
  <line x1="105" y1="160" x2="295" y2="160" stroke="#22c55e" stroke-width="0.7" opacity="0.3" />
  <!-- Pixel Mascot Face Inside Screen -->
  <!-- Eyes -->
  <rect x="140" y="90" width="28" height="30" rx="4" fill="#4ade80" />
  <rect x="154" y="96" width="10" height="12" fill="#052e0d" />
  <rect x="232" y="90" width="28" height="30" rx="4" fill="#4ade80" />
  <rect x="236" y="96" width="10" height="12" fill="#052e0d" />
  <!-- Blushing Cheeks -->
  <rect x="130" y="130" width="16" height="8" rx="2" fill="#86efac" opacity="0.8" />
  <rect x="254" y="130" width="16" height="8" rx="2" fill="#86efac" opacity="0.8" />
  <!-- Cheerful Smile -->
  <path d="M 165 140 Q 200 165 235 140" fill="none" stroke="#4ade80" stroke-width="5" stroke-linecap="round" />
  <!-- Floppy Drive Bay & Status LED -->
  <rect x="105" y="205" width="90" height="12" rx="2" fill="#051a05" stroke="#16a34a" stroke-width="1.5" />
  <line x1="112" y1="211" x2="183" y2="211" stroke="#22c55e" stroke-width="2" />
  <circle cx="280" cy="211" r="4" fill="#ef4444" />
  <circle cx="265" cy="211" r="4" fill="#22c55e" />
  <!-- Mechanical Keyboard -->
  <path d="M 60 250 L 340 250 L 360 305 L 40 305 Z" fill="#0f1f0f" stroke="#22c55e" stroke-width="3" />
  <!-- Keycaps -->
  <g fill="#1b381b" stroke="#22c55e" stroke-width="1">
    <rect x="70" y="260" width="22" height="16" rx="2" />
    <rect x="100" y="260" width="22" height="16" rx="2" />
    <rect x="130" y="260" width="22" height="16" rx="2" />
    <rect x="160" y="260" width="22" height="16" rx="2" />
    <rect x="190" y="260" width="22" height="16" rx="2" />
    <rect x="220" y="260" width="22" height="16" rx="2" />
    <rect x="250" y="260" width="22" height="16" rx="2" />
    <rect x="280" y="260" width="22" height="16" rx="2" />
    <rect x="310" y="260" width="22" height="16" rx="2" />
    <!-- Spacebar Row -->
    <rect x="120" y="282" width="160" height="16" rx="3" fill="#22c55e" />
  </g>
</svg>`

// 3. 8x Braille Wildlife / Night Falcon SVG
const BRAILLE_WILDLIFE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
  <defs>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#020617" />
      <stop offset="70%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
    <radialGradient id="moonGlow" cx="70%" cy="30%" r="35%">
      <stop offset="0%" stop-color="#fef08a" stop-opacity="0.95" />
      <stop offset="40%" stop-color="#e2e8f0" stop-opacity="0.4" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="falconFeather" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc" />
      <stop offset="40%" stop-color="#94a3b8" />
      <stop offset="100%" stop-color="#334155" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#nightSky)" />
  <!-- Glowing Full Moon -->
  <circle cx="280" cy="90" r="55" fill="url(#moonGlow)" />
  <circle cx="280" cy="90" r="38" fill="#f8fafc" />
  <circle cx="295" cy="85" r="8" fill="#e2e8f0" opacity="0.6" />
  <circle cx="270" cy="105" r="12" fill="#cbd5e1" opacity="0.4" />
  <!-- Stars -->
  <g fill="#ffffff" opacity="0.7">
    <circle cx="45" cy="40" r="1.5" />
    <circle cx="110" cy="65" r="1.2" />
    <circle cx="160" cy="35" r="1.8" />
    <circle cx="80" cy="110" r="1.2" />
    <circle cx="360" cy="45" r="1.5" />
    <circle cx="330" cy="140" r="1.2" />
  </g>
  <!-- Gnarled Pine Branch -->
  <path d="M 0 270 Q 120 250 200 255 Q 280 260 400 240 L 400 320 L 0 320 Z" fill="#090d16" />
  <path d="M 60 258 Q 180 240 340 248" stroke="#334155" stroke-width="12" stroke-linecap="round" fill="none" />
  <!-- Falcon Body & Head -->
  <!-- Tail Feathers -->
  <polygon points="150,230 130,290 165,280" fill="#1e293b" />
  <polygon points="160,230 155,295 180,285" fill="#334155" />
  <!-- Wing -->
  <path d="M 170 140 Q 230 170 215 250 Q 170 230 150 180 Z" fill="url(#falconFeather)" stroke="#1e293b" stroke-width="2" />
  <!-- Wing Feather Details -->
  <path d="M 175 160 Q 210 185 200 235" stroke="#475569" stroke-width="2" fill="none" />
  <path d="M 185 170 Q 220 195 210 240" stroke="#475569" stroke-width="2" fill="none" />
  <!-- Chest -->
  <path d="M 145 130 Q 120 170 140 230 Q 170 240 180 210 Q 175 150 145 130 Z" fill="#f1f5f9" />
  <!-- Chest Feather Stipples -->
  <circle cx="140" cy="170" r="2" fill="#64748b" />
  <circle cx="150" cy="180" r="2.5" fill="#475569" />
  <circle cx="145" cy="195" r="2" fill="#64748b" />
  <circle cx="155" cy="205" r="2.5" fill="#475569" />
  <!-- Head & Crown -->
  <path d="M 140 135 Q 145 95 180 95 Q 200 100 195 125 L 175 140 Z" fill="#e2e8f0" stroke="#334155" stroke-width="1.5" />
  <!-- Raptor Beak -->
  <path d="M 195 108 Q 225 110 215 128 Q 200 120 195 120 Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.5" />
  <path d="M 215 128 Q 212 135 205 130" stroke="#78350f" stroke-width="1.5" fill="none" />
  <!-- Glowing Eye -->
  <circle cx="178" cy="112" r="7" fill="#fbbf24" stroke="#0f172a" stroke-width="2" />
  <circle cx="178" cy="112" r="3.5" fill="#020617" />
  <circle cx="180" cy="110" r="1.5" fill="#ffffff" />
  <!-- Talons gripping branch -->
  <path d="M 155 245 Q 165 240 170 252" stroke="#f59e0b" stroke-width="3.5" fill="none" stroke-linecap="round" />
  <path d="M 170 245 Q 180 240 185 252" stroke="#f59e0b" stroke-width="3.5" fill="none" stroke-linecap="round" />
</svg>`

// 4. Architectural Metropolis Blueprint SVG
const BLUEPRINT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
  <defs>
    <pattern id="bpGrid" width="16" height="16" patternUnits="userSpaceOnUse">
      <path d="M 16 0 L 0 0 0 16" fill="none" stroke="#1e3a8a" stroke-width="0.8" />
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="#0a192f" />
  <rect width="100%" height="100%" fill="url(#bpGrid)" />
  <!-- Drawing Border & Title Block -->
  <rect x="15" y="15" width="370" height="290" fill="none" stroke="#38bdf8" stroke-width="2" />
  <rect x="230" y="255" width="150" height="45" fill="#0f274a" stroke="#38bdf8" stroke-width="1.5" />
  <text x="240" y="272" font-family="monospace" font-size="9" font-weight="bold" fill="#38bdf8">SCALE: 1:500 ARCH</text>
  <text x="240" y="288" font-family="monospace" font-size="8" fill="#93c5fd">TOWER ELEVATION // REV-4</text>
  <!-- Main Isometric Tower Structure -->
  <!-- Base Foundation -->
  <polygon points="120,250 200,225 280,250 200,275" fill="#172554" stroke="#38bdf8" stroke-width="2" />
  <!-- Lower Tier Tower -->
  <polygon points="135,230 200,210 265,230 265,130 200,110 135,130" fill="none" stroke="#60a5fa" stroke-width="2" />
  <line x1="200" y1="210" x2="200" y2="110" stroke="#93c5fd" stroke-width="2.5" />
  <!-- Floor Level Divisions -->
  <line x1="135" y1="205" x2="200" y2="185" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3 2" />
  <line x1="200" y1="185" x2="265" y2="205" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3 2" />
  <line x1="135" y1="180" x2="200" y2="160" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3 2" />
  <line x1="200" y1="160" x2="265" y2="180" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3 2" />
  <line x1="135" y1="155" x2="200" y2="135" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3 2" />
  <line x1="200" y1="135" x2="265" y2="155" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3 2" />
  <!-- Structural Cross Bracing (Trusses) -->
  <line x1="135" y1="230" x2="200" y2="160" stroke="#38bdf8" stroke-width="1" />
  <line x1="135" y1="160" x2="200" y2="230" stroke="#38bdf8" stroke-width="1" />
  <line x1="200" y1="210" x2="265" y2="130" stroke="#38bdf8" stroke-width="1" />
  <line x1="200" y1="130" x2="265" y2="210" stroke="#38bdf8" stroke-width="1" />
  <!-- Upper Spire Tower -->
  <polygon points="160,115 200,102 240,115 240,55 200,42 160,55" fill="none" stroke="#60a5fa" stroke-width="2" />
  <line x1="200" y1="102" x2="200" y2="42" stroke="#93c5fd" stroke-width="2" />
  <!-- Crown Needle -->
  <line x1="200" y1="42" x2="200" y2="18" stroke="#ffffff" stroke-width="2.5" />
  <circle cx="200" cy="18" r="3" fill="#ffffff" />
  <!-- Dimension Reference Lines & Indicators -->
  <line x1="95" y1="230" x2="95" y2="42" stroke="#38bdf8" stroke-width="1" stroke-dasharray="4 3" />
  <line x1="90" y1="230" x2="100" y2="230" stroke="#38bdf8" stroke-width="1.5" />
  <line x1="90" y1="42" x2="100" y2="42" stroke="#38bdf8" stroke-width="1.5" />
  <text x="50" y="140" font-family="monospace" font-size="9" fill="#38bdf8" transform="rotate(-90 50 140)">H = 340.00 M</text>
  <!-- Technical Radial Coordinate Marks -->
  <circle cx="200" cy="225" r="45" fill="none" stroke="#38bdf8" stroke-width="0.8" stroke-dasharray="4 4" />
  <circle cx="200" cy="225" r="70" fill="none" stroke="#38bdf8" stroke-width="0.8" stroke-dasharray="2 4" />
</svg>`

// 5. Vintage Macintosh 1984 Chiaroscuro SVG
const VINTAGE_MAC_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
  <defs>
    <radialGradient id="spotlight" cx="65%" cy="35%" r="55%">
      <stop offset="0%" stop-color="#ffffff" />
      <stop offset="60%" stop-color="#cbd5e1" />
      <stop offset="100%" stop-color="#020617" />
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#000000" />
  <circle cx="250" cy="120" r="140" fill="url(#spotlight)" opacity="0.9" />
  <!-- High Contrast Chiaroscuro Portrait Profile -->
  <path d="M 0 0 L 160 0 C 180 40 160 80 180 110 C 190 125 210 130 220 145 C 230 160 215 175 225 190 C 235 205 210 225 215 250 L 220 320 L 0 320 Z" fill="#000000" />
  <!-- Illuminated Face Forehead & Nose -->
  <path d="M 195 70 Q 235 60 250 95 Q 260 115 245 130 L 275 145 L 250 160 Q 270 180 240 200 Q 230 230 200 240 Z" fill="#ffffff" />
  <!-- Deep Eye Socket Shadow -->
  <polygon points="215,110 235,115 220,130" fill="#000000" />
  <!-- Cheekbone & Jaw Definition -->
  <path d="M 230 160 Q 210 180 190 200 L 220 220 Q 240 190 230 160 Z" fill="#94a3b8" />
  <!-- Dramatic Neck Column -->
  <polygon points="190,230 240,240 235,320 170,320" fill="#ffffff" />
  <polygon points="170,230 195,240 185,320 150,320" fill="#334155" />
  <!-- Halftone Pattern Simulation Blocks -->
  <g fill="#ffffff" opacity="0.6">
    <rect x="290" y="50" width="8" height="8" />
    <rect x="310" y="70" width="6" height="6" />
    <rect x="330" y="95" width="4" height="4" />
    <rect x="300" y="140" width="6" height="6" />
    <rect x="320" y="165" width="4" height="4" />
    <rect x="280" y="210" width="8" height="8" />
  </g>
</svg>`

// 6. Cosmic Nebula & Astrophotography SVG
const SPACE_GALAXY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
  <defs>
    <radialGradient id="nebulaCore" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fffbeb" />
      <stop offset="25%" stop-color="#fbbf24" />
      <stop offset="55%" stop-color="#d97706" />
      <stop offset="80%" stop-color="#78350f" />
      <stop offset="100%" stop-color="#05020a" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="planetGrad" cx="35%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#fde68a" />
      <stop offset="50%" stop-color="#b45309" />
      <stop offset="100%" stop-color="#1e0b04" />
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#05020a" />
  <!-- Radiant Nebula Dust Cloud -->
  <ellipse cx="200" cy="160" rx="170" ry="90" fill="url(#nebulaCore)" transform="rotate(-20 200 160)" opacity="0.85" />
  <!-- Spiral Arm Dust Swirls -->
  <path d="M 60 120 Q 150 70 240 130 Q 330 190 350 250" stroke="#f59e0b" stroke-width="8" fill="none" opacity="0.5" stroke-linecap="round" filter="blur(2px)" />
  <path d="M 80 230 Q 160 250 230 190 Q 300 130 310 70" stroke="#ea580c" stroke-width="7" fill="none" opacity="0.4" stroke-linecap="round" filter="blur(2px)" />
  <!-- Starfield Stippling -->
  <g fill="#ffffff">
    <circle cx="30" cy="40" r="1.5" opacity="0.8" />
    <circle cx="75" cy="80" r="1.2" opacity="0.9" />
    <circle cx="110" cy="30" r="2.0" opacity="0.7" />
    <circle cx="340" cy="35" r="1.5" opacity="0.9" />
    <circle cx="370" cy="110" r="1.8" opacity="0.8" />
    <circle cx="360" cy="270" r="1.5" opacity="0.7" />
    <circle cx="50" cy="280" r="1.2" opacity="0.8" />
    <circle cx="95" cy="200" r="2.2" opacity="0.95" />
    <circle cx="280" cy="260" r="1.8" opacity="0.8" />
  </g>
  <!-- Radiant Core Star -->
  <polygon points="200,135 204,156 225,160 204,164 200,185 196,164 175,160 196,156" fill="#ffffff" />
  <circle cx="200" cy="160" r="14" fill="#fef08a" opacity="0.8" />
  <!-- Celestial Ringed Planet in Foreground -->
  <g transform="translate(100, 95)">
    <!-- Back of Ring -->
    <ellipse cx="0" cy="0" rx="42" ry="12" fill="none" stroke="#d97706" stroke-width="4" stroke-dasharray="0 65 65 0" transform="rotate(-25)" opacity="0.7" />
    <!-- Planet Sphere -->
    <circle cx="0" cy="0" r="22" fill="url(#planetGrad)" />
    <!-- Front of Ring -->
    <ellipse cx="0" cy="0" rx="42" ry="12" fill="none" stroke="#fde68a" stroke-width="4" stroke-dasharray="65 65 0 0" transform="rotate(-25)" />
    <ellipse cx="0" cy="0" rx="46" ry="14" fill="none" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="75 75 0 0" transform="rotate(-25)" opacity="0.8" />
  </g>
</svg>`

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

export const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "cyberpunk-samurai",
    title: "Cyberpunk Samurai",
    subtitle: "High-contrast neon visor & Japanese Katakana glyphs",
    category: "Sci-Fi & Cyber",
    badge: "Katakana + CRT",
    badgeColor: "bg-pink-500/10 text-pink-700 border-pink-500/20",
    description:
      "Showcases neon cyan & magenta TrueColor gradients mapped to Japanese Katakana characters, Sobel edge contour overlay, and phosphor bloom.",
    dataUrl: svgToDataUrl(CYBERPUNK_SAMURAI_SVG),
    width: 400,
    height: 320,
    recommended: {
      width: "120",
      tone: "katakana",
      colorMode: "cyberpunk",
      terminalTheme: "obsidian",
      fontFamily: "modern",
      dither: "floyd-steinberg",
      edgeMode: "sobel-overlay",
      edgeThreshold: 32,
      crtScanlines: true,
      crtGlow: true,
    },
  },
  {
    id: "braille-wildlife",
    title: "Night Falcon",
    subtitle: "8× subpixel resolution with intricate feather stippling",
    category: "Wildlife & Nature",
    badge: "8× Braille Matrix",
    badgeColor: "bg-teal-500/10 text-teal-700 border-teal-500/20",
    description:
      "Demonstrates 2×4 subpixel dot packing (U+2800..U+28FF) rendering fine feathers, moonlit contours, and talons at 8× higher spatial clarity.",
    dataUrl: svgToDataUrl(BRAILLE_WILDLIFE_SVG),
    width: 400,
    height: 320,
    recommended: {
      width: "100",
      tone: "braille",
      brailleThreshold: 118,
      colorMode: "color",
      terminalTheme: "obsidian",
      fontFamily: "modern",
      dither: "floyd-steinberg",
      edgeMode: "none",
      contrast: "1.2",
      sharpen: 30,
      crtScanlines: false,
      crtGlow: false,
    },
  },
  {
    id: "retro-terminal-mascot",
    title: "1982 BBS Mascot",
    subtitle: "MS-DOS CP437 geometry with Bayer 4×4 halftone",
    category: "Vintage Computing",
    badge: "CP437 Halftone",
    badgeColor: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
    description:
      "Emulates a classic 1980s green phosphor CRT monitor running MS-DOS with crosshatch Bayer 4×4 ordered dithering and vintage blocks.",
    dataUrl: svgToDataUrl(RETRO_MASCOT_SVG),
    width: 400,
    height: 320,
    recommended: {
      width: "96",
      tone: "geometric",
      colorMode: "retro-matrix",
      terminalTheme: "matrix",
      fontFamily: "retro",
      dither: "bayer",
      edgeMode: "none",
      crtScanlines: true,
      crtGlow: true,
    },
  },
  {
    id: "architectural-blueprint",
    title: "Metropolis Blueprint",
    subtitle: "Pure Sobel wireframe contour extraction",
    category: "Architecture & Drafting",
    badge: "Sobel Line Art",
    badgeColor: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20",
    description:
      "Isolates skyscraper trusses, suspension cables, and technical draft lines into clean directional text glyphs (/, \\, |, -, +).",
    dataUrl: svgToDataUrl(BLUEPRINT_SVG),
    width: 400,
    height: 320,
    recommended: {
      width: "120",
      tone: "minimal",
      colorMode: "monochrome",
      terminalTheme: "obsidian",
      fontFamily: "consolas",
      edgeMode: "edges-only",
      edgeThreshold: 26,
      dither: "none",
      contrast: "1.3",
      crtScanlines: false,
      crtGlow: false,
    },
  },
  {
    id: "vintage-macintosh",
    title: "1984 Mac Chiaroscuro",
    subtitle: "Atkinson 6-point diffusion & deep block shades",
    category: "Classic Chiaroscuro",
    badge: "Atkinson Dither",
    badgeColor: "bg-slate-500/10 text-slate-700 border-slate-500/20",
    description:
      "Pioneered by Bill Atkinson for the original 1984 Apple Macintosh, preserving stark white highlights and deep blacks on human silhouettes.",
    dataUrl: svgToDataUrl(VINTAGE_MAC_SVG),
    width: 400,
    height: 320,
    recommended: {
      width: "100",
      tone: "blocks",
      colorMode: "monochrome",
      terminalTheme: "paper",
      fontFamily: "courier",
      dither: "atkinson",
      contrast: "1.4",
      gamma: 1.15,
      edgeMode: "none",
      crtScanlines: false,
      crtGlow: false,
    },
  },
  {
    id: "space-galaxy",
    title: "Amber Cosmic Nebula",
    subtitle: "Swirling spiral arms mapped with math & science notation",
    category: "Astrophotography",
    badge: "Math & Amber",
    badgeColor: "bg-amber-500/10 text-amber-800 border-amber-500/20",
    description:
      "Cosmic dust clouds, celestial ringed planets, and radiant stars mapped using scientific symbols (·±÷×√∫≈≠) on a glowing amber CRT display.",
    dataUrl: svgToDataUrl(SPACE_GALAXY_SVG),
    width: 400,
    height: 320,
    recommended: {
      width: "120",
      tone: "math",
      colorMode: "retro-amber",
      terminalTheme: "amber",
      fontFamily: "modern",
      dither: "floyd-steinberg",
      gamma: 1.25,
      sharpen: 35,
      crtScanlines: false,
      crtGlow: true,
    },
  },
]
