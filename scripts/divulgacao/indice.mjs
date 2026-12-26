function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function card({ title, lang, links, text, alt, folder, page }) {
  const first = page === 'consulting' ? 'Parceiros' : page === 'support' ? 'Newsletter' : 'LinkedIn';
  const channels = Object.entries(links).map(([name, link]) =>
    `<option value="${escape(link)}"${name === first ? ' selected' : ''}>${name}</option>`).join('');
  return `<article id="${lang}-${page}">
    <div>
      <h3 lang="${lang}">${escape(title.split(' | ')[0])}</h3>
      <label>Canal de divulgação <select>${channels}</select></label>
      <textarea rows="8" lang="${lang}" readonly aria-label="${lang === 'pt' ? 'Texto com link' : 'Copy with link'}">${escape(text)}

${escape(links[first])}</textarea>
      <button type="button">Copiar texto e link</button>
      <span role="status"></span>
      <p><a href="${folder}divulgacao.txt">Texto, links e descrição da imagem</a></p>
    </div>
    <div>
      <a href="${folder}capa.jpg"><img class="cover" lang="${lang}" alt="${escape(alt)}" src="${folder}capa.jpg"></a>
      <div class="qr">
        <img alt="QR para o material impresso" src="${folder}qr.png" width="112" height="112">
        <div>Imagem para divulgação<br><a href="${folder}capa.jpg" download>Baixar JPG</a>
        <p>QR para impressão<br><a href="${folder}qr.png" download>PNG</a> ou <a href="${folder}qr.svg" download>SVG</a></p></div>
      </div>
    </div>
  </article>`;
}

export function renderIndex(entries, published) {
  const date = new Date().toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  const languages = { pt: 'Português', en: 'Inglês' };
  const groups = Object.keys(languages).filter(lang => entries.some(entry => entry.lang === lang));
  const shortcuts = {
    home: 'Início', software: 'Software', consulting: 'Consultoria',
    support: 'Suporte', calculator: 'Calculadora', comparator: 'Comparador',
  };
  const navigation = groups.map(lang => {
    const links = entries.filter(entry => entry.lang === lang).map(({ page }) =>
      `<a href="#${lang}-${page}">${shortcuts[page]}</a>`);
    return `<div><strong>${languages[lang]}</strong>${links.join('')}</div>`;
  }).join('');
  return `<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Divulgação | Knebel &amp; Knebel</title>
<style>
*{box-sizing:border-box}
body{margin:0 auto;max-width:68rem;padding:2rem 5%;font:1rem/1.55 system-ui,sans-serif;color:#092858;background:#fff7e8}
header p{max-width:78ch}h1,h2,h3{line-height:1.16;letter-spacing:-.035em}
h1{margin:.4rem 0;font-size:clamp(1.7rem,5vw,3rem)}
h2{color:#1146ac;font:italic 2.4rem Georgia,serif;margin:1.6rem 0 .5rem}
h3{font-size:1.5rem;margin:.2rem 0 1rem}a{color:#1146ac;text-underline-offset:.18em}
nav div{display:flex;flex-wrap:wrap;gap:.25rem 1rem;margin-top:.5rem}nav strong{min-width:6rem}
article{border-top:1px solid #09285855;padding:1.75rem 0;display:grid;grid-template-columns:1.25fr 1fr;gap:6%}
article>div{min-width:0}label{display:flex;gap:.4rem 1rem;align-items:center;flex-wrap:wrap}
button,textarea,select{font:inherit;color:inherit;border:1px solid #09285880;border-radius:.5rem;padding:.35rem .8rem;background:white}
textarea{display:block;width:100%;margin:.8rem 0;resize:vertical;padding:.8rem}
button{border:0;background:#1146ac;color:white;cursor:pointer;padding:.6rem 1rem;border-radius:2rem}
[role=status]{display:block;font-size:.9rem}img{display:block}.cover{width:100%}
.qr{display:flex;align-items:center;gap:1rem;margin-top:1rem;font-size:.9rem}.qr p{margin:.5rem 0 0}
@media(max-width:48rem){article{grid-template-columns:1fr;gap:.5rem}}
</style></head>
<body><header><strong>Knebel &amp; Knebel</strong>
<h1>Material de divulgação</h1>
<p>${published ? `Destinos conferidos em ${date}. Todos responderam no idioma e no endereço esperados.` :
    'Pacote completo para planejamento. Confira se a página já está no ar antes de divulgar.'}</p>
<p>Escolha o canal para ajustar o link. Use a descrição da imagem no campo de texto alternativo. Para impressão, mantenha a borda branca do QR e teste uma prova com o celular.</p>
<nav>${navigation}</nav></header>
<main>${groups.map(lang => `<section id="${lang}"><h2>${languages[lang]}</h2>${entries.filter(e => e.lang === lang).map(card).join('')}</section>`).join('')}</main>
<script>
for (const article of document.querySelectorAll('article')) {
  const field = article.querySelector('textarea');
  const channel = article.querySelector('select');
  const status = article.querySelector('[role=status]');
  const copy = field.value.slice(0, field.value.lastIndexOf('\\n'));
  function fitText() {
    field.style.height = 'auto';
    field.style.height = (field.scrollHeight + 2) + 'px';
  }
  function syncChannel() {
    field.value = copy + '\\n' + channel.value;
    status.textContent = '';
    fitText();
  }
  syncChannel();
  window.addEventListener('resize', fitText);
  window.addEventListener('pageshow', syncChannel);
  channel.onchange = syncChannel;
  article.querySelector('button').onclick = async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = 'Texto e link copiados.';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'Texto selecionado. Use a opção Copiar do dispositivo.';
    }
  };
}
</script></body></html>`;
}
