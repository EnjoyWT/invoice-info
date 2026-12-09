import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const indexPath = resolve('index.html')
const index = readFileSync(indexPath, 'utf8')
const cssPath = resolve('src/style.css')
const css = readFileSync(cssPath, 'utf8')
const faqPath = resolve('src/components/SectionFaq.vue')
const faq = readFileSync(faqPath, 'utf8')
const ctaPath = resolve('src/components/SectionCta.vue')
const cta = readFileSync(ctaPath, 'utf8')
const heroPath = resolve('src/components/SectionHero.vue')
const hero = readFileSync(heroPath, 'utf8')
const navPath = resolve('src/components/TheNavbar.vue')
const nav = readFileSync(navPath, 'utf8')
const otherProductsPath = resolve('src/components/SectionOtherProducts.vue')
const otherProducts = readFileSync(otherProductsPath, 'utf8')
const appPath = resolve('src/App.vue')
const app = readFileSync(appPath, 'utf8')
const mainPath = resolve('src/main.js')
const main = readFileSync(mainPath, 'utf8')
const pricingPath = resolve('src/components/SectionPricing.vue')
const componentsDir = resolve('src/components')
const componentSources = readdirSync(componentsDir)
  .filter((file) => file.endsWith('.vue'))
  .map((file) => [file, readFileSync(resolve(componentsDir, file), 'utf8')])
const howItWorks = readFileSync(resolve('src/components/SectionHowItWorks.vue'), 'utf8')

const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '')
const unlayeredGlobalReset = /(?:^|})\s*\*\s*\{[^}]*\b(?:margin|padding)\s*:\s*0\b[^}]*\}/m

if (unlayeredGlobalReset.test(stripped)) {
  throw new Error(
    'style.css contains an unlayered universal reset. Put resets in @layer base or remove them so Tailwind utilities keep precedence.'
  )
}

if (!/--font-sans\s*:/.test(stripped)) {
  throw new Error('style.css must define --font-sans for Tailwind v4 font-sans utilities.')
}

if (cta.includes('免费下载')) {
  throw new Error('SectionCta should not include the phrase 免费下载.')
}

if (!faq.includes('目前已适配常见增值税发票、电子发票、行程单、车票等版式；遇到特殊样式，也会继续补齐兼容。')) {
  throw new Error('SectionFaq should use the trial compatibility copy.')
}

if (!nav.includes('class="text-base font-semibold tracking-tight text-apple-black"')) {
  throw new Error('Navbar brand text should use text-base.')
}

if (!nav.includes('class="text-base font-semibold text-apple-black opacity-85 hover:opacity-100 transition-opacity"')) {
  throw new Error('Navbar links should use text-base and be bold.')
}

if (nav.includes("link.label === '产品功能' ? 'font-semibold' : 'font-normal'")) {
  throw new Error('Navbar links should all be bold, not only 产品功能.')
}

for (const [name, source] of [
  ['TheNavbar', nav],
  ['SectionHero', hero],
  ['SectionCta', cta],
]) {
  if (!source.includes('href="https://fp.yoloxy.com"')) {
    throw new Error(`${name} free-use CTA should link to https://fp.yoloxy.com.`)
  }

  if (!source.includes('target="_blank"')) {
    throw new Error(`${name} free-use CTA should open in a new tab.`)
  }

  if (!source.includes('rel="noopener noreferrer"')) {
    throw new Error(`${name} external CTA should use noopener noreferrer.`)
  }
}

for (const [file, source] of componentSources) {
  const arbitraryClass = source.match(/:?class\s*=\s*["'][^"']*\[[^\]]+\][^"']*["']/)

  if (arbitraryClass) {
    throw new Error(`${file} contains arbitrary Tailwind class syntax: ${arbitraryClass[0]}`)
  }
}

if (!howItWorks.includes('id="how-it-works"')) {
  throw new Error('SectionHowItWorks should expose id="how-it-works" for nav anchors.')
}

if ((howItWorks.match(/how-fly-in/g) || []).length !== 4) {
  throw new Error('SectionHowItWorks should animate the two desktop arrows plus steps 2 and 3 from the right.')
}

if (!existsSync(pricingPath)) {
  throw new Error('SectionPricing.vue is required for the pricing module.')
}

const pricing = readFileSync(pricingPath, 'utf8')

if (!app.includes('<SectionPricing />') || !app.includes("import SectionPricing from './components/SectionPricing.vue'")) {
  throw new Error('App.vue should render SectionPricing.')
}

for (const required of ['gsap.fromTo', 'toggleActions', 'gsap.matchMedia', 'prefers-reduced-motion: reduce', 'prefers-reduced-motion: no-preference']) {
  if (!app.includes(required)) {
    throw new Error(`App.vue should use GSAP scroll reveal support: ${required}.`)
  }
}

for (const required of ['.how-fly-in', "trigger: '#how-it-works'", 'x: 96', 'stagger: 0.14']) {
  if (!app.includes(required)) {
    throw new Error(`App.vue should animate the how-it-works desktop steps from the right: ${required}.`)
  }
}

for (const required of ['__APP_VERSION__', '__APP_COMMIT__', '__APP_BUILD_TIME__']) {
  if (!main.includes(required)) {
    throw new Error(`main.js should print build version metadata: ${required}.`)
  }
}

if (!readFileSync(resolve('vite.config.js'), 'utf8').includes('build version=')) {
  throw new Error('vite.config.js should print build version metadata to terminal output.')
}

if (/\.fade-in\s*\{[^}]*opacity\s*:\s*0/s.test(css)) {
  throw new Error('CSS should not hide .fade-in by default; GSAP should own runtime visibility.')
}

if (!pricing.includes('id="pricing"')) {
  throw new Error('SectionPricing should expose id="pricing" for nav anchors.')
}

for (const required of ['1 个月 Pro', '3 个月 Pro', '1 年 Pro', '永久会员', '¥5.9', '¥12.9', '¥29.9', '¥69', '¥19.9', '¥49.9', '¥129']) {
  if (!pricing.includes(required)) {
    throw new Error(`SectionPricing is missing ${required}.`)
  }
}

for (const outdated of ['6 个月 Pro', '¥79.9', '¥199']) {
  if (pricing.includes(outdated)) {
    throw new Error(`SectionPricing should not include outdated pricing: ${outdated}.`)
  }
}

for (const required of ['https://auth.yoloxy.com/api/billing/products', 'invoice_pro_3m', "'x-app-key': AUTHHUB_APP_KEY"]) {
  if (!pricing.includes(required)) {
    throw new Error(`SectionPricing should stay synchronized with AuthHub: ${required}.`)
  }
}

if (!pricing.includes('包含其他工具会员永久权益')) {
  throw new Error('Permanent membership copy should mention other tool memberships.')
}

for (const required of ['hover:-translate-y-1', 'hover:shadow-md', 'hover:border-apple-blue/50']) {
  if (!pricing.includes(required)) {
    throw new Error(`Pricing cards should include hover interaction: ${required}.`)
  }
}

for (const required of ['Mac 动态壁纸软件', '证件照与证件扫描', '票据归档助手', '永久会员', '敬请期待', '努力开发中']) {
  if (!otherProducts.includes(required)) {
    throw new Error(`SectionOtherProducts is missing ${required}.`)
  }
}

for (const required of ['开通任一 Pro 套餐后', '同一账号', '通用会员权益', '无需重复购买']) {
  if (!otherProducts.includes(required)) {
    throw new Error(`SectionOtherProducts should explain shared membership access: ${required}.`)
  }
}

if (!otherProducts.includes("image: '/WechatIMG228662.jpg'")) {
  throw new Error('SectionOtherProducts should use WechatIMG228662.jpg for the Mac wallpaper product.')
}

if (!otherProducts.includes("alt: 'Mac 动态壁纸软件界面截图'")) {
  throw new Error('SectionOtherProducts product image should include descriptive alt text.')
}

if (otherProducts.includes('[产品 A 名称]') || otherProducts.includes('[产品 B 名称]')) {
  throw new Error('SectionOtherProducts should not include placeholder products.')
}

if (!otherProducts.includes("name: 'PDF 在线签'") || !otherProducts.includes("href: 'https://sign.yoloxy.com/'")) {
  throw new Error('SectionOtherProducts should link to the live PDF signing tool.')
}

if (!otherProducts.includes("href: 'https://zj.yoloxy.com'")) {
  throw new Error('SectionOtherProducts should link the ID-photo tool to zj.yoloxy.com.')
}

if ((otherProducts.match(/action: '努力开发中'/g) || []).length !== 1) {
  throw new Error('Only the newly added product should be marked as coming soon.')
}

for (const [label, required] of [
  ['description meta', /<meta\s+name="description"/],
  ['canonical link', /<link\s+rel="canonical"\s+href="https:\/\/invoice\.yoloxy\.com\/"/],
  ['favicon link', /<link\s+rel="icon"\s+href="\/favicon\.ico"/],
  ['apple touch icon link', /<link\s+rel="apple-touch-icon"\s+href="\/apple-touch-icon\.png"/],
  ['manifest link', /<link\s+rel="manifest"\s+href="\/site\.webmanifest"/],
  ['og title meta', /<meta\s+property="og:title"/],
  ['og description meta', /<meta\s+property="og:description"/],
  ['og url meta', /<meta\s+property="og:url"\s+content="https:\/\/invoice\.yoloxy\.com\/"/],
  ['twitter card meta', /<meta\s+name="twitter:card"/],
  ['structured data', /<script\s+type="application\/ld\+json"/],
]) {
  if (!required.test(index)) {
    throw new Error(`index.html is missing SEO/GEO metadata: ${label}`)
  }
}

for (const requiredFile of [
  'public/favicon.ico',
  'public/apple-touch-icon.png',
  'public/robots.txt',
  'public/sitemap.xml',
  'public/site.webmanifest',
  'public/llms.txt',
]) {
  if (!existsSync(resolve(requiredFile))) {
    throw new Error(`${requiredFile} is required for favicon and SEO/GEO configuration.`)
  }
}
