import enigmas from './enigmas.js';
import { decifrar } from './cifra.js';

const CHAVE = 'recrutamento-detectives-progresso';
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

    if (r) {
      corpo.insertAdjacentHTML('beforeend', `
        <span class="carimbo carimbo-resolvido">Resolvido</span>
        <p class="revelacao">Algarismo descoberto: <strong>${r.algarismo}</strong></p>`);
      const p = document.createElement('p');
      p.className = 'instrucoes';
      p.textContent = r.instrucoes;
      corpo.append(p);
    } else if (ativo) {
      corpo.insertAdjacentHTML('beforeend', `
        <form class="resposta" autocomplete="off">
          <label for="resp-${i}">A tua resposta:</label>
          <div class="linha">
            <input id="resp-${i}" name="resposta" required spellcheck="false">
            <button type="submit">Verificar</button>
          </div>
          <p class="mensagem" role="status" aria-live="polite"></p>
        </form>`);
      corpo.querySelector('form').addEventListener('submit', (ev) => verificar(ev, i));
    } else {
      corpo.insertAdjacentHTML('beforeend',
        '<p class="selado-texto">Resolve primeiro o processo anterior.</p>');
    }
    $processos.append(art);
  });

  const completo = resolvidos.length === enigmas.length;
  $final.hidden = !completo;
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
  const valor = form.resposta.value;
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
  $processos.children[i + 1]?.querySelector('input')?.focus({ preventScroll: true });
}

document.getElementById('recomecar').addEventListener('click', () => {
  if (confirm('Apagar todo o progresso e recomeçar a prova?')) {
    resolvidos = [];
    guardar();
    desenhar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

desenhar();
