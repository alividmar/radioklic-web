// RadioKlic: Cloudflare Worker (brezplačen račun zadošča)
//   /?url=<naslov toka>        -> {"title":"..."}   naslov skladbe (ICY)
//   /stream?url=<naslov toka>  -> zvok              za postaje, ki oddajajo samo prek http://
// Omejitev: Cloudflare ne dovoli povezav na gole IP-naslove (npr. http://77.38.12.198:8000/...).

// Strani, ki smejo uporabljati ta Worker. Brez tega seznama bi ga lahko uporabljal kdorkoli.
// Če RadioKlic odpiraš še z drugega naslova, ga dodaj sem (brez poševnice na koncu).
const DOVOLJENE = ['https://alividmar.github.io'];

const json = (o, status, cors) => new Response(JSON.stringify(o), {
  status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' },
});

// Poveži se; po 8 s brez odgovora odnehaj. Ko tok steče, omejitve ni več.
async function odpri(url, headers) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try { return await fetch(url, { headers, signal: ctl.signal }); }
  finally { clearTimeout(t); }
}

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';
    if (!DOVOLJENE.includes(origin)) return json({ title: '', error: 'Stran nima dovoljenja: ' + (origin || 'neznan izvor') }, 403, {});
    const cors = { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Headers': '*' } });
    if (request.method !== 'GET') return json({ error: 'Samo GET' }, 405, cors);

    const here = new URL(request.url), target = here.searchParams.get('url');
    let u;
    try { u = new URL(target); } catch { u = null; }
    if (!u || !/^https?:$/.test(u.protocol)) return json({ title: '', error: 'url manjka' }, 400, cors);

    return here.pathname === '/stream' ? zvok(u.href, cors) : naslov(u.href, cors);
  },
};

async function zvok(url, cors) {
  try {
    const res = await odpri(url, { 'User-Agent': 'Mozilla/5.0 RadioKlic' });
    const type = res.headers.get('Content-Type') || '';
    // Prepusti samo zvok, ne pa spletnih strani ali drugih datotek
    if (!res.ok || !/^(audio\/|application\/ogg)/i.test(type)) {
      if (res.body) await res.body.cancel();
      return json({ error: 'Ni zvočni tok (' + res.status + ' ' + type + ')' }, 415, cors);
    }
    return new Response(res.body, { headers: { ...cors, 'Content-Type': type, 'Cache-Control': 'no-store' } });
  } catch (e) {
    return json({ error: String(e) }, 502, cors);
  }
}

async function naslov(url, cors) {
  try {
    const res = await odpri(url, { 'Icy-MetaData': '1', 'User-Agent': 'Mozilla/5.0 RadioKlic' });
    const metaint = parseInt(res.headers.get('icy-metaint') || '0', 10);
    if (!res.body || !(metaint > 0 && metaint <= 65536)) {
      if (res.body) await res.body.cancel();
      return json({ title: '' }, 200, cors);
    }
    const reader = res.body.getReader();
    let buf = new Uint8Array(0);
    const beri = async (n) => {
      while (buf.length < n) {
        const { value, done } = await reader.read();
        if (done) return false;
        const nb = new Uint8Array(buf.length + value.length); nb.set(buf); nb.set(value, buf.length); buf = nb;
      }
      return true;
    };
    // Prvi blok je včasih prazen, zato preverimo do tri
    let title = '', poz = 0;
    for (let i = 0; i < 3 && !title; i++) {
      if (!await beri(poz + metaint + 1)) break;
      const len = buf[poz + metaint] * 16, start = poz + metaint + 1;
      if (!await beri(start + len)) break;
      if (len) {
        const bytes = buf.slice(start, start + len);
        let text;
        try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
        catch { text = new TextDecoder('windows-1250').decode(bytes); }
        const m = text.replace(/\0/g, '').match(/StreamTitle='(.*?)';/s);
        title = m ? m[1].trim() : '';
      }
      poz = start + len;
    }
    await reader.cancel();
    return json({ title }, 200, cors);
  } catch (e) {
    return json({ title: '', error: String(e) }, 200, cors);
  }
}
