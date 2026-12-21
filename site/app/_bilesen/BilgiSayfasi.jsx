'use client';
// Hakkında / Yardım / Gizlilik sayfalarının ortak kabuğu. Dil, görüntüleyiciyle aynı ayardan okunur (localStorage syv-dil).
import { useEffect, useState } from 'react';
import './bilgi.css';

const UST = {
  tr: { ana: 'Ana Sayfa', kok: 'https://spineyoyo.com/', geri: '← Görüntüleyiciye dön', hakkinda: 'Hakkında', yardim: 'Yardım', gizlilik: 'Gizlilik', uyari: 'Tanı için değildir. Eğitim, araştırma ve ölçüm içindir.' },
  en: { ana: 'Home', kok: 'https://spineyoyo.com/en/', geri: '← Back to the viewer', hakkinda: 'About', yardim: 'Help', gizlilik: 'Privacy', uyari: 'Not for diagnosis. For education, research and measurement.' },
};

export default function BilgiSayfasi({ icerik }) {
  const [dil, setDil] = useState('tr');
  useEffect(() => {
    let d = 'tr'; try { d = localStorage.getItem('syv-dil') === 'en' ? 'en' : 'tr'; } catch (e) {}
    setDil(d); document.documentElement.lang = d;
  }, []);
  const sec = (d) => { try { localStorage.setItem('syv-dil', d); localStorage.setItem('i18nextLng', d === 'tr' ? 'tr-TR' : 'en-US'); } catch (e) {} setDil(d); document.documentElement.lang = d; };
  const u = UST[dil], c = icerik[dil];
  return (
    <div className="bilgi">
      <nav className="bilgi-aile" aria-label="SpineYOYO">
        <a href={u.kok}>{u.ana}</a><a href="/">Viewer</a><a href={u.kok + 'zimm/'}>ZIMM</a>
      </nav>
      <header className="bilgi-ust">
        <a href="/" className="bilgi-logo" aria-label="SpineYOYO Viewer"><img src="/marka/logo-yatay.svg" alt="SpineYOYO Viewer" height="32" /></a>
        <nav aria-label={dil === 'tr' ? 'Sayfalar' : 'Pages'}>
          <a href="/about">{u.hakkinda}</a><a href="/help">{u.yardim}</a><a href="/privacy">{u.gizlilik}</a>
        </nav>
        <span className="bilgi-dil" role="group" aria-label="Dil / Language">
          <button type="button" aria-pressed={dil === 'tr'} onClick={() => sec('tr')}>TR</button>
          <button type="button" aria-pressed={dil === 'en'} onClick={() => sec('en')}>EN</button>
        </span>
      </header>
      <main className="bilgi-govde">
        <h1>{c.baslik}</h1>
        {c.bolumler.map((b) => (
          <section key={b.baslik} id={b.id}>
            <h2>{b.baslik}</h2>
            {b.metin.map((m, i) => <p key={i}>{m}</p>)}
          </section>
        ))}
        <p><a className="bilgi-dugme" href="/">{u.geri}</a></p>
      </main>
      <footer className="bilgi-alt">SpineYOYO Viewer · {u.uyari}</footer>
    </div>
  );
}
