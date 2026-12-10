import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, Check, ChevronDown, Copy, Images, Menu, Phone, X } from 'lucide-react';
import { Hero } from './Hero';
import { VideoMarquee } from './VideoMarquee';
import { PhotoGallery } from './PhotoGallery';
import { bulbTypes, inquiryMessage, peso, products, type Socket } from './data/products';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/latin-800.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-600.css';
import './style.css';

const facebook = 'https://www.facebook.com/people/Nightlux-Led/61589553603663/';
const phone = 'tel:+639762797953';
const links = [['Home', 'home'], ['Products', 'products'], ['Videos', 'videos'], ['Photos', 'photos'], ['Compare', 'compare'], ['Buying Guide', 'guide'], ['Contact', 'contact']];
type Product = typeof products[number];
type Inquiry = { product: Product; socket: Socket };

function Brand() {
  return <a href="#home" className="brand" aria-label="NIGHTLUX home">
    <img src="/media/brand/wordmark.webp" width="651" height="147" alt="NIGHTLUX" />
  </a>;
}
function Navigation({ afterNavigate }: { afterNavigate?: () => void }) {
  return links.map(([label, id]) => <a key={id} href={`#${id}`} onClick={afterNavigate}>{label}</a>);
}
function Header() {
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(window.scrollY > 16);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 900px)');
    const closeOnDesktop = () => { if (desktop.matches) menu.current?.close(); };
    const update = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', update, { passive: true });
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      window.removeEventListener('scroll', update);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, []);
  return <header className={scrolled ? 'header scrolled' : 'header'}>
    <div className="wrap header-inner">
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation"><Navigation /></nav>
      <a className="button outline header-cta" href="#contact">Inquire <ArrowUpRight /></a>
      <button className="icon-button menu-button" aria-label="Open navigation" aria-controls="mobile-menu" aria-expanded={open}
        onClick={() => { menu.current?.showModal(); setOpen(true); }}><Menu /></button>
    </div>
    <dialog ref={menu} id="mobile-menu" className="mobile-menu" aria-label="Mobile navigation" onClose={() => setOpen(false)}>
      <button className="icon-button close" aria-label="Close navigation" onClick={() => menu.current?.close()}><X /></button>
      <nav aria-label="Mobile navigation"><Navigation afterNavigate={() => menu.current?.close()} /></nav>
    </dialog>
  </header>;
}

function ProductCard({ product, inquire }: { product: Product; inquire: (item: Inquiry) => void }) {
  const [socket, setSocket] = useState<Socket>('H4');
  const [photosOpen, setPhotosOpen] = useState(false);
  const photoDialog = useRef<HTMLDialogElement>(null);
  const primaryPhoto = `/media/products/${product.id}.webp`;
  const alternatePhoto = `/media/products/${product.id}-alternate.webp`;

  useEffect(() => {
    if (photosOpen) photoDialog.current?.showModal();
  }, [photosOpen]);

  return <article className="product-card">
    <div className={`product-image ${product.id}`}>
      <img src={primaryPhoto} alt={`${product.name} bulbs and packaging`} loading="lazy" />
      <img className="product-image-alternate" src={alternatePhoto} alt="" loading="lazy" />
      <button className="button outline product-photo-button" type="button" aria-label={`View photos of ${product.name}`}
        onClick={() => setPhotosOpen(true)}><Images /> View photos</button>
    </div>
    <dialog ref={photoDialog} className="model-dialog" aria-label={`${product.name} photos`} onClose={() => setPhotosOpen(false)}>
      <button className="icon-button close" aria-label="Close product photos" onClick={() => photoDialog.current?.close()}><X /></button>
      {photosOpen && <div className="model-photos">
        <img src={primaryPhoto} alt={`${product.name} bulbs and packaging, first view`} />
        <img src={alternatePhoto} alt={`${product.name} bulbs and packaging, alternate view`} />
      </div>}
    </dialog>
    <div className="product-body">
      <p className="eyebrow">{product.tier}</p>
      <h3>{product.name}</h3>
      <dl className="specs">
        <div><dt>Output / pair</dt><dd>{product.lumensPair.toLocaleString('en-PH')} lm</dd></div>
        <div><dt>Power / pair</dt><dd>{product.wattsPair} W</dd></div>
        <div><dt>Light</dt><dd>{product.color}</dd></div>
      </dl>
      <fieldset><legend>Bulb socket</legend><div className="sockets">
        {bulbTypes.map(type => <label key={type}><input type="radio" name={product.id} value={type}
          checked={socket === type} onChange={() => setSocket(type)} /><span>{type}</span></label>)}
      </div></fieldset>
      <p className="price" aria-live="polite">{peso(product.prices[socket])} <small>/ pair · {socket}</small></p>
      <p className="price-groups">H4 {peso(product.prices.H4)} · All other listed sockets {peso(product.prices.H11)}</p>
      <button className="button outline wide" onClick={() => inquire({ product, socket })}>Inquire about {product.id.toUpperCase()} <ArrowUpRight /></button>
    </div>
  </article>;
}

const comparison = [
  ['Light color', (p: Product) => p.color],
  ['Listed output / pair', (p: Product) => p.lumensPair.toLocaleString('en-PH') + ' lm'],
  ['Listed power / pair', (p: Product) => p.wattsPair + ' W'],
  ['H4 / pair', (p: Product) => peso(p.prices.H4)],
  ['H11, 9005, 9006, H1, H7 / pair', (p: Product) => peso(p.prices.H11)],
] as const;

const guide = [
  ['How do I find my bulb socket?', 'Check your owner’s manual or the markings on your existing bulb. Confirm which socket your vehicle uses for the specific lamp you’re replacing.'],
  ['What should I verify before buying?', 'Ask the seller or installer to confirm socket, housing, physical clearance and electrical compatibility. Confirm applicable lighting regulations and have the beam alignment checked after installation.'],
  ['What do pair-rated specifications mean?', 'The listed lumens and watts apply to both bulbs together. Actual beam pattern and visibility depend on the bulb, housing and alignment.'],
  ['How do I inquire about a pair?', 'Choose your model and socket, then open its inquiry panel. Copy the message, visit NIGHTLUX on Facebook and include your vehicle make, model and year. You can also call 09762797953.'],
] as const;

function InquiryDialog({ item }: { item: Inquiry }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState('');
  const message = inquiryMessage(item.product, item.socket);
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setStatus('Message copied.');
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus('Message selected. Use your device’s copy command.');
    }
  }
  return <>
    <p className="eyebrow">Product inquiry</p>
    <h2 id="inquiry-title">{item.product.name}</h2>
    <p>{item.socket} · {peso(item.product.prices[item.socket])} per pair</p>
    <label htmlFor="message">Message to send on Facebook</label>
    <textarea id="message" ref={field} value={message} readOnly rows={4} />
    <div className="actions">
      <button className="button outline" onClick={copy}><Copy /> Copy message</button>
      <a className="button primary" href={facebook} target="_blank" rel="noopener noreferrer">Open Facebook <ArrowUpRight /></a>
    </div>
    <p className="copy-status" role="status">{status}</p>
  </>;
}

function App() {
  const inquiry = useRef<HTMLDialogElement>(null);
  const [item, setItem] = useState<Inquiry | null>(null);
  return <>
    <a className="skip" href="#main">Skip to content</a>
    <Header />
    <main id="main" tabIndex={-1}>
      <Hero />
      <div className="spark-background">
        <section id="products" className="section wrap">
          <div className="section-head"><div><p className="eyebrow">The collection</p><h2>CHOOSE YOUR LIGHT.</h2>
            <p className="collection-intro">Your best-value choice for automotive LED bulbs.</p></div>
            <a className="text-link" href="#compare">Compare all models <ArrowDown /></a></div>
          <div className="catalog">{products.map(product => <ProductCard key={product.id} product={product}
            inquire={selection => { setItem(selection); inquiry.current?.showModal(); }} />)}</div>
          <p className="spec-note">Seller-listed specifications and prices. Confirm fit and availability before purchase.</p>
        </section>
        <VideoMarquee />
        <PhotoGallery />
        <section id="compare" className="section compare"><div className="wrap">
          <p className="eyebrow">Model comparison</p><h2>COMPARE THE LINEUP.</h2>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Model comparison table">
            <table><thead><tr><th scope="col">Specification</th>{products.map(p => <th key={p.id} scope="col">{p.name}
              {p.id === 's1' && <small>Highest listed output</small>}</th>)}</tr></thead>
              <tbody>{comparison.map(([label, getValue]) => <tr key={label}><th scope="row">{label}</th>{products.map(p => <td key={p.id}>{getValue(p)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div></section>
        <section id="guide" className="section wrap guide">
          <div><p className="eyebrow">Buying guide</p><h2>CHECK YOUR FIT.</h2></div>
          <div className="faq">{guide.map(([question, answer]) => <details key={question}><summary>{question}<ChevronDown /></summary><p>{answer}</p></details>)}</div>
        </section>
        <section id="contact" className="contact"><div className="wrap contact-inner">
          <div>
            <p className="eyebrow">Join the NIGHTLUX family</p>
            <h2>WANT TO GROW WITH US?</h2>
            <ul className="contact-benefits">
              {['High-quality LED lights', 'Trusted by riders and drivers', 'Fast nationwide shipping', 'Commission opportunities for partners'].map(benefit =>
                <li key={benefit}><Check aria-hidden="true" />{benefit}</li>)}
            </ul>
            <p>Become a NIGHTLUX partner and earn commissions. Send us a message today to get started.</p>
          </div>
          <div className="actions"><a className="button primary" href={facebook} target="_blank" rel="noopener noreferrer">Message NIGHTLUX on Facebook <ArrowUpRight /></a>
            <a className="button outline" href={phone}><Phone /> 09762797953</a></div>
        </div></section>
      </div>
    </main>
    <footer className="wrap footer"><Brand /><nav aria-label="Footer navigation"><Navigation /></nav>
      <div className="footer-contact"><a href={facebook} target="_blank" rel="noopener noreferrer">Facebook <ArrowUpRight /></a><a href={phone}>09762797953</a></div>
      <small>© {new Date().getFullYear()} NIGHTLUX</small>
    </footer>
    <dialog className="inquiry" ref={inquiry} aria-labelledby="inquiry-title" onClose={() => setItem(null)}>
      <button className="icon-button close" aria-label="Close inquiry" onClick={() => inquiry.current?.close()}><X /></button>
      {item && <InquiryDialog item={item} />}
    </dialog>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
