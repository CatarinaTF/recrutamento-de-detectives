import enigmas, { recuperacao } from './enigmas.js';
import { decifrar, normalizar } from './cifra.js';

// ---------- Código de acesso à página ----------
// Só trava quem abre o link; não é cifra (os textos continuam no código-fonte).
const ACESSO_HASH = '82ea302346638e5bece608476cf8a3251b61940e8c2bc6c320e915a0656967c3';
const CHAVE_ACESSO = 'recrutamento-detectives-acesso';

async function hashAcesso(texto) {
  const dados = new TextEncoder().encode('recrutamento:' + normalizar(texto).replace(/ /g, ''));
  const h = await crypto.subtle.digest('SHA-256', dados);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function abrirPortao() {
  document.body.classList.remove('bloqueado');
  document.getElementById('portao').remove();
}

if (localStorage.getItem(CHAVE_ACESSO) === ACESSO_HASH) abrirPortao();
else {
  const form = document.getElementById('form-portao');
  form.querySelector('input').focus();
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const $msg = form.querySelector('.mensagem');
    if (await hashAcesso(form.querySelector('input').value) === ACESSO_HASH) {
      localStorage.setItem(CHAVE_ACESSO, ACESSO_HASH);
      abrirPortao();
      window.scrollTo(0, 0);
    } else {
      $msg.className = 'mensagem errada';
      $msg.textContent = 'Código errado. O acesso a este arquivo é reservado.';
      form.classList.remove('abanar');
      void form.offsetWidth;
      form.classList.add('abanar');
    }
  });
}

const CHAVE = 'recrutamento-detectives-progresso';
// Contagem decrescente do ecrã final: meia-noite de 25 de dezembro (hora local)
const DATA_ULTIMA_MENSAGEM = new Date(2026, 11, 25, 0, 0, 0);
let resolvidos = JSON.parse(localStorage.getItem(CHAVE) || '[]');

const $digitos = document.getElementById('digitos');
const $processos = document.getElementById('processos');
const $final = document.getElementById('final');

const MSG_ERRADA = [
  'Hmm… essa pista não bate certo. Volta a examinar as provas.',
  'Não é isso, detetive. Lê o enigma outra vez com atenção.',
  'Quase todos os grandes detetives falham à primeira. Tenta de novo!',
];

function guardar() {
  localStorage.setItem(CHAVE, JSON.stringify(resolvidos));
}

function desenhar() {
  $digitos.innerHTML = enigmas.map((_, i) => {
    const r = resolvidos[i];
    return `<span class="digito ${r ? 'revelado' : ''}">${r ? r.algarismo : '?'}</span>`;
  }).join('');

  $processos.innerHTML = '';
  enigmas.forEach((e, i) => {
    const r = resolvidos[i];
    const ativo = !r && i === resolvidos.length;
    const art = document.createElement('article');
    art.className = `folha processo ${r ? 'resolvido' : ativo ? 'ativo' : 'selado'}`;
    art.innerHTML = `
      <div class="processo-cabecalho">
        <p class="numero">Processo n.º ${i + 1}</p>
      </div>
      <div class="processo-corpo">
        <h3>${ativo || r ? e.titulo : 'Arquivo selado'}</h3>
      </div>`;
    const corpo = art.querySelector('.processo-corpo');

    if (ativo && e.pista) {
      const cab = art.querySelector('.processo-cabecalho');
      const id = `pista-${i}`;
      cab.insertAdjacentHTML('beforeend', `
        <button type="button" class="botao-pista" aria-expanded="false" aria-controls="${id}" title="Pedir uma pista">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>
          <span>Pista</span>
        </button>`);
      const caixa = document.createElement('p');
      caixa.className = 'pista';
      caixa.id = id;
      caixa.hidden = true;
      caixa.textContent = e.pista;
      corpo.before(caixa);
      cab.querySelector('.botao-pista').addEventListener('click', (ev) => {
        const b = ev.currentTarget;
        const abrir = caixa.hidden;
        caixa.hidden = !abrir;
        b.setAttribute('aria-expanded', String(abrir));
      });
    }

    if (r) {
      corpo.insertAdjacentHTML('beforeend', `
        <span class="carimbo carimbo-resolvido">Resolvido</span>
        <p class="revelacao">Algarismo descoberto: <strong>${r.algarismo}</strong></p>`);
      const p = document.createElement('p');
      p.className = 'instrucoes';
      p.textContent = r.instrucoes;
      corpo.append(p);
    } else if (ativo) {
      for (const linha of e.texto ?? []) {
        const p = document.createElement('p');
        p.className = 'enunciado';
        p.textContent = linha;
        corpo.append(p);
      }
      const n = e.palavras ?? 0;
      const campos = n > 0
        ? Array.from({ length: n }, (_, k) =>
            e.numeros
              ? `<input class="palavra num ${e.digitos ? 'dig' : ''}" name="resposta" aria-label="${e.digitos ? 'Algarismo' : 'Número'} ${k + 1}" required inputmode="numeric" autocomplete="off">`
              : `<input class="palavra" name="resposta" aria-label="Palavra ${k + 1}" required spellcheck="false" autocapitalize="off">`).join('')
        : `<textarea id="resp-${i}" class="livre" name="resposta" rows="2" required spellcheck="false" autocapitalize="off"></textarea>`;
      corpo.insertAdjacentHTML('beforeend', `
        <form class="resposta" autocomplete="off">
          ${n > 0 ? '' : `<label for="resp-${i}">A tua resposta:</label>`}
          <div class="linha">
            <div class="campos ${n > 0 ? 'campos-palavras' : ''} ${e.numeros ? 'campos-numeros' : ''}">${campos}</div>
            <button type="submit">Verificar</button>
          </div>
          <p class="mensagem" role="status" aria-live="polite"></p>
        </form>`);
      const form = corpo.querySelector('form');
      form.addEventListener('submit', (ev) => verificar(ev, i));
      // Enter numa caixa de frase também verifica
      form.querySelector('textarea')?.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' && !ev.shiftKey) {
          ev.preventDefault();
          form.requestSubmit();
        }
      });
      // Um espaço (ou colar várias palavras) passa para a caixa seguinte
      const palavras = [...form.querySelectorAll('.palavra')];
      palavras.forEach((inp, k) => {
        inp.addEventListener('input', (ev) => {
          if (e.digitos) {
            // Um algarismo por caixa: avança sozinho e reparte o que for colado
            let d = inp.value.replace(/\D/g, '');
            if (ev.inputType === 'insertText' && /^\d$/.test(ev.data ?? '')) d = ev.data;
            inp.value = d.slice(0, 1);
            const seguinte = palavras[k + 1];
            if (!d || !seguinte) return;
            if (d.length > 1) {
              seguinte.value = d.slice(1);
              seguinte.dispatchEvent(new Event('input'));
            }
            if (d.length === 1 || !seguinte.value) seguinte.focus();
            if (d.length === 1) seguinte.select();
            return;
          }
          if (e.maximo) {
            // Números até e.maximo: avança sozinho quando o número já não pode crescer
            // (ex.: com máximo 24, "6" avança logo; "1" espera, "14" avança; "2"+"9" fica 2 | 9)
            const seguinte = palavras[k + 1];
            const espaco = /\s/.test(inp.value);
            const [primeira, ...outras] = inp.value.trim().split(/\s+/);
            const d = primeira.replace(/\D/g, '');
            if (!d) { inp.value = ''; return; }
            let tok;
            let completo = true;
            if (d.length >= 2 && (d[0] === '0' || Number(d.slice(0, 2)) <= e.maximo)) tok = d.slice(0, 2);
            else if (d.length >= 2) tok = d[0];
            else {
              tok = d;
              completo = Number(d) * 10 > e.maximo || espaco;
            }
            const resto = [d.slice(tok.length), ...outras].filter(Boolean).join(' ');
            inp.value = tok;
            if (!seguinte) return;
            if (resto) {
              seguinte.value = resto;
              seguinte.focus();
              seguinte.dispatchEvent(new Event('input'));
            } else if (completo) {
              seguinte.focus();
              seguinte.select();
            }
            return;
          }
          if (!/\s/.test(inp.value) || !palavras[k + 1]) return;
          const [primeira, ...resto] = inp.value.split(/\s+/);
          inp.value = primeira;
          const seguinte = palavras[k + 1];
          seguinte.value = resto.join(' ') + seguinte.value;
          seguinte.focus();
          seguinte.setSelectionRange(seguinte.value.length, seguinte.value.length);
          seguinte.dispatchEvent(new Event('input'));
        });
        if (e.digitos || e.maximo) inp.addEventListener('focus', () => inp.select());
        inp.addEventListener('keydown', (ev) => {
          if (ev.key === 'Backspace' && !inp.value && palavras[k - 1]) {
            ev.preventDefault();
            palavras[k - 1].focus();
          }
        });
      });
    } else {
      corpo.insertAdjacentHTML('beforeend',
        '<p class="selado-texto">Resolve primeiro o processo anterior.</p>');
    }
    $processos.append(art);
  });

  const completo = resolvidos.length === enigmas.length;
  $final.hidden = !completo;
  document.getElementById('recuperar').hidden = completo;
  if (completo) {
    document.getElementById('codigo-final').textContent =
      resolvidos.map((r) => r.algarismo).join(' ');
  }
}

let tentativas = 0;
async function verificar(ev, i) {
  ev.preventDefault();
  const form = ev.currentTarget;
  const $msg = form.querySelector('.mensagem');
  const $botao = form.querySelector('button');
  const valor = [...form.querySelectorAll('input, textarea')]
    .map((x) => x.value.trim())
    .map((v) => (enigmas[i].numeros ? v.replace(/^0+(?=\d)/, '') : v))
    .join(' ');
  if (!valor.trim()) return;

  $botao.disabled = true;
  $msg.className = 'mensagem';
  $msg.textContent = 'A analisar as provas…';

  let conteudo = null;
  for (const v of enigmas[i].variantes) {
    conteudo = await decifrar(valor, v);
    if (conteudo) break;
  }

  $botao.disabled = false;
  if (!conteudo) {
    $msg.className = 'mensagem errada';
    $msg.textContent = MSG_ERRADA[tentativas++ % MSG_ERRADA.length];
    form.closest('.processo').classList.remove('abanar');
    void form.offsetWidth;
    form.closest('.processo').classList.add('abanar');
    return;
  }

  tentativas = 0;
  resolvidos[i] = conteudo;
  guardar();
  desenhar();
  const alvo = $final.hidden ? $processos.children[i] : $final;
  alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
  $processos.children[i + 1]?.querySelector('input, textarea')?.focus({ preventScroll: true });
}

// Recuperar o progresso com o código do cartão (se o browser o tiver apagado)
document.getElementById('form-recuperar').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.currentTarget;
  const $msg = form.querySelector('.mensagem');
  const $botao = form.querySelector('button');
  const codigo = form.querySelector('input').value.replace(/\D/g, '');
  if (!codigo) return;
  $botao.disabled = true;
  $msg.className = 'mensagem';
  $msg.textContent = 'A consultar o arquivo…';
  const tudo = await decifrar(codigo, recuperacao);
  $botao.disabled = false;
  if (!tudo) {
    $msg.className = 'mensagem errada';
    $msg.textContent = 'Esse código não abre nenhum processo. Confirma o teu cartão.';
    return;
  }
  resolvidos = tudo;
  guardar();
  desenhar();
  $final.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Pede ao browser para não apagar o progresso (Chrome/Firefox; o Safari pode ignorar)
navigator.storage?.persist?.().catch(() => {});

document.getElementById('recomecar').addEventListener('click', () => {
  if (confirm('Apagar todo o progresso e recomeçar a prova?')) {
    resolvidos = [];
    guardar();
    desenhar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

desenhar();

function contagem() {
  const falta = DATA_ULTIMA_MENSAGEM - Date.now();
  const fim = falta <= 0;
  document.querySelector('.contagem-unidades').hidden = fim;
  const $fim = document.getElementById('contagem-fim');
  $fim.hidden = !fim;
  document.getElementById('contagem-titulo').textContent = fim ? 'Última mensagem' : 'Última mensagem em:';
  if (fim) {
    if (!$fim.childElementCount) {
      const linhas = resolvidos.find((r) => r?.mensagemFinal)?.mensagemFinal
        ?? ['Chegou o dia da última mensagem!'];
      const lista = [].concat(linhas);
      for (const [k, linha] of lista.entries()) {
        const p = document.createElement('p');
        if (/^[“"«]/.test(linha)) p.className = 'frase-secreta';
        else if (k === 0) p.className = 'ordem';
        else if (k === lista.length - 1) p.className = 'remate';
        p.textContent = linha;
        $fim.append(p);
      }
    }
    return;
  }
  const s = Math.floor(falta / 1000);
  const dois = (n) => String(n).padStart(2, '0');
  document.getElementById('cd-dias').textContent = Math.floor(s / 86400);
  document.getElementById('cd-horas').textContent = dois(Math.floor(s / 3600) % 24);
  document.getElementById('cd-min').textContent = dois(Math.floor(s / 60) % 60);
  document.getElementById('cd-seg').textContent = dois(s % 60);
}
contagem();
setInterval(contagem, 1000);
