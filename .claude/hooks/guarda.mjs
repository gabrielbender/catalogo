// Guarda de comandos: roda antes de cada comando de terminal do Claude.
//   bloqueia: merge de PR, commit na main e push forçado
//   pergunta: git commit e git push comuns
//   o resto passa sem comentário
//
// Protege contra descuido, não contra quem quer driblar: um comando montado com
// variáveis ou escondido num script passa. Quem protege a main de verdade é o
// ruleset do GitHub.
import { readFileSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { posix, win32 } from 'node:path';
import { fileURLToPath } from 'node:url';

const MOTIVOS = {
  merge:
    'Bloqueado: quem mescla PR é o usuário, pelo GitHub ou pelo Orca. Avise que o PR está pronto.',
  main: 'Bloqueado: a main só recebe mudanças por pull request. Use uma worktree com branch própria.',
  forcado:
    'Bloqueado: push forçado reescreve o histórico no GitHub. Para atualizar a branch, traga a main com git merge.',
  commit: 'Confirma o commit? Só confirme se você já viu o resultado.',
  push: 'Confirma o push? Ele envia os commits para o GitHub.',
  falha: 'A guarda de comandos não conseguiu analisar este comando. Confira antes de confirmar.',
};

// --- Leitura do comando ---------------------------------------------------------
// Separa o texto em comandos simples ({ palavras, heredoc }), sem confundir o que
// está entre aspas, em comentário ou em heredoc com um comando de verdade.
function separar(texto, ps) {
  const comandos = [];
  const escape = ps ? '`' : '\\';
  let i = 0;

  function lerAspasDuplas() {
    let valor = '';
    i++;
    while (i < texto.length && texto[i] !== '"') {
      if (texto[i] === escape) {
        if (ps || '"\\$`\n'.includes(texto[i + 1])) {
          if (texto[i + 1] !== '\n') valor += texto[i + 1] ?? '';
          i += 2;
        } else valor += texto[i++];
      } else if (texto.startsWith('$(', i)) {
        i += 2;
        lerComandos(')');
        valor += '$()';
      } else if (!ps && texto[i] === '`') {
        i++;
        lerComandos('`');
        valor += '$()';
      } else valor += texto[i++];
    }
    i++;
    return valor;
  }

  function lerComandos(fim) {
    let palavras = [];
    let palavra = null;
    let descartar = false; // a próxima palavra é o destino de um redirecionamento
    let chaves = 0;
    let heredoc = '';
    let pendentes = [];

    const fecharPalavra = () => {
      if (palavra !== null) {
        if (descartar) descartar = false;
        else palavras.push(palavra);
      }
      palavra = null;
      chaves = 0;
    };
    const fecharComando = () => {
      fecharPalavra();
      descartar = false;
      if (palavras.length) comandos.push({ palavras, heredoc });
      palavras = [];
      heredoc = '';
    };
    const lerHeredocs = () => {
      for (const { marca, recuo } of pendentes) {
        while (i < texto.length) {
          const quebra = texto.indexOf('\n', i);
          const linha = texto.slice(i, quebra < 0 ? undefined : quebra).replace(/\r$/, '');
          i = quebra < 0 ? texto.length : quebra + 1;
          if ((recuo ? linha.replace(/^\t+/, '') : linha) === marca) break;
          heredoc += `${linha}\n`;
        }
      }
      pendentes = [];
    };

    while (i < texto.length) {
      const c = texto[i];
      const prox = texto[i + 1];

      if (c === fim) {
        i++;
        break;
      }
      if (c === escape) {
        if (prox === '\n') i += 2;
        else if (prox === '\r') i += 3;
        else {
          palavra = (palavra ?? '') + (prox ?? '');
          i += 2;
        }
      } else if (ps && c === '@' && (prox === "'" || prox === '"') && palavra === null) {
        const final = texto.indexOf(`\n${prox}@`, i);
        palavra = texto.slice(i + 2, final < 0 ? undefined : final);
        i = final < 0 ? texto.length : final + 3;
      } else if (c === "'") {
        const final = texto.indexOf("'", i + 1);
        palavra = (palavra ?? '') + texto.slice(i + 1, final < 0 ? undefined : final);
        i = final < 0 ? texto.length : final + 1;
      } else if (c === '"') {
        palavra = (palavra ?? '') + lerAspasDuplas();
      } else if (c === '$' && prox === '(') {
        i += 2;
        lerComandos(')');
        palavra = (palavra ?? '') + '$()';
      } else if (!ps && c === '`') {
        i++;
        lerComandos('`');
        palavra = (palavra ?? '') + '$()';
      } else if (c === '(') {
        fecharPalavra();
        i++;
        lerComandos(')');
      } else if (c === '#' && palavra === null) {
        while (i < texto.length && texto[i] !== '\n') i++;
      } else if (!ps && c === '<' && prox === '<' && texto[i + 2] !== '<') {
        fecharPalavra();
        const [tudo, recuo, , marca] = /^<<(-?)[ \t]*(['"\\]?)([^\s'";|&<>()]+)['"]?/.exec(
          texto.slice(i),
        ) ?? ['<<'];
        if (marca) pendentes.push({ marca, recuo });
        i += tudo.length;
      } else if (c === '<' || c === '>') {
        // o número antes do > é o canal (2>), não um argumento
        if (/^\d$/.test(palavra ?? '')) palavra = null;
        fecharPalavra();
        while ('<>'.includes(texto[i]) && i < texto.length) i++;
        if (texto[i] === '&') i++;
        descartar = true;
      } else if (c === '\n') {
        i++;
        if (pendentes.length) lerHeredocs();
        fecharComando();
      } else if (c === ';' || c === '|' || c === '&' || c === ')') {
        // com heredoc à espera, o corpo só vem na próxima linha
        i++;
        fecharComando();
      } else if (c === '{' && palavra === null && (ps || /\s/.test(prox ?? ' '))) {
        i++;
        fecharComando();
      } else if (c === '}' && chaves === 0 && (ps || palavra === null)) {
        i++;
        fecharComando();
      } else if (/\s/.test(c)) {
        i++;
        fecharPalavra();
      } else {
        if (c === '{') chaves++;
        if (c === '}') chaves--;
        palavra = (palavra ?? '') + c;
        i++;
      }
    }
    fecharComando();
  }

  while (i < texto.length) lerComandos(null);
  return comandos;
}

// --- Interpretação ----------------------------------------------------------------
const PREFIXOS = new Set(
  'if then else elif do while until ! time command builtin exec foreach-object %'.split(' '),
);
const ENVOLTORIOS = new Set(
  'xargs timeout nohup env sudo nice stdbuf winpty start-process'.split(' '),
);
const SHELLS = new Set('bash sh zsh dash'.split(' '));
const POWERSHELLS = new Set(['powershell', 'pwsh']);
const IRPARA = new Set('cd chdir pushd set-location push-location sl'.split(' '));
const ALVOS = new Set([...SHELLS, ...POWERSHELLS, 'cmd', 'git', 'gh', 'eval', 'iex']);

const nomeDe = (palavra) =>
  palavra
    .replaceAll('\\', '/')
    .split('/')
    .pop()
    .toLowerCase()
    .replace(/\.(exe|cmd)$/, '');

function limparInicio(palavras) {
  let resto = [...palavras];
  while (resto.length) {
    const atribuicao = /^\$[\w:]+=(.+)$/.exec(resto[0]);
    if (atribuicao) resto[0] = atribuicao[1];
    else if (resto[0].startsWith('$') && resto[1] === '=') resto = resto.slice(2);
    else if (/^\w+\+?=/.test(resto[0]) || PREFIXOS.has(resto[0].toLowerCase())) resto.shift();
    else if (ENVOLTORIOS.has(nomeDe(resto[0]))) {
      const alvo = resto.findIndex((p, n) => n > 0 && ALVOS.has(nomeDe(p)));
      if (alvo < 0) return [];
      resto = resto.slice(alvo);
    } else break;
  }
  return resto;
}

function resolverPasta(atual, destino) {
  if (atual === null || !destino || destino === '-' || /[$%*]/.test(destino)) return null;
  let alvo = destino.replaceAll('\\', '/').replace(/^~(?=\/|$)/, homedir().replaceAll('\\', '/'));
  const base = atual.replaceAll('\\', '/');
  if (!/^[a-z]:/i.test(base)) return posix.resolve(base, alvo);
  alvo = alvo.replace(/^\/([a-z])(?=\/|$)/i, '$1:/');
  const pasta = win32.resolve(base, alvo).replaceAll('\\', '/');
  return pasta[0].toUpperCase() + pasta.slice(1);
}

const temOpcaoCurta = (args, letra) =>
  args.some((a) => /^-[a-zA-Z]+$/.test(a) && a.includes(letra));

export function decidir({ comando, cwd, ferramenta, git }) {
  let resultado = null;
  let pasta = resolverPasta(cwd, '.');
  const trocas = new Map(); // branch depois de um switch no mesmo comando

  const registrar = (decisao, qual) => {
    if (decisao === 'deny' ? resultado?.decisao !== 'deny' : !resultado)
      resultado = { decisao, motivo: MOTIVOS[qual] };
  };
  const branchEm = (onde) =>
    onde === null ? null : trocas.has(onde) ? trocas.get(onde) : git.branchAtual(onde);

  function verGh(args) {
    if (args.includes('--help') || args.includes('-h')) return;
    const posicionais = [];
    for (let n = 0; n < args.length; n++) {
      if (['-R', '--repo'].includes(args[n])) n++;
      else if (!args[n].startsWith('-')) posicionais.push(args[n]);
    }
    const [grupo, acao] = posicionais;
    if (grupo === 'pr' && acao === 'merge') registrar('deny', 'merge');
    if (
      grupo === 'api' &&
      args.some((a) => /pulls\/[^/]+\/merge\b|mergePullRequest|enablePullRequestAutoMerge/.test(a))
    )
      registrar('deny', 'merge');
  }

  function verGit(args) {
    let onde = pasta;
    let n = 0;
    for (; n < args.length && args[n].startsWith('-'); n++) {
      if (args[n] === '-C') onde = resolverPasta(onde, args[++n]);
      else if (args[n].startsWith('--git-dir')) {
        onde = null;
        if (!args[n].includes('=')) n++;
      } else if (['-c', '--work-tree', '--namespace'].includes(args[n])) n++;
    }
    const acao = args[n];
    const resto = args.slice(n + 1);

    if (acao === 'switch' || acao === 'checkout') {
      const criar = resto.findIndex((a) => /^(-[bBcC]|--create|--force-create|--orphan)$/.test(a));
      const destino =
        criar >= 0 ? resto[criar + 1] : resto.find((a) => !a.startsWith('-') || a === '-');
      if (onde === null || !destino) return;
      if (criar >= 0) trocas.set(onde, destino);
      else if (destino === '-') trocas.set(onde, null);
      // checkout de arquivo não troca a branch
      else if (!resto.includes('--') && git.existeBranch(onde, destino)) trocas.set(onde, destino);
    } else if (acao === 'commit') {
      if (branchEm(onde) === 'main') registrar('deny', 'main');
      else registrar('ask', 'commit');
    } else if (
      ['cherry-pick', 'revert', 'am'].includes(acao) ||
      (acao === 'merge' && !resto.includes('--ff-only'))
    ) {
      // também criam commits
      if (branchEm(onde) === 'main') registrar('deny', 'main');
    } else if (acao === 'push') {
      const forcado =
        resto.some((a) => a.startsWith('--force') || a === '--mirror' || a.startsWith('+')) ||
        temOpcaoCurta(resto, 'f');
      if (forcado) registrar('deny', 'forcado');
      else registrar('ask', 'push');
    }
  }

  function analisar(texto, ps, nivel = 0) {
    if (nivel > 5) return registrar('ask', 'falha');
    for (const { palavras, heredoc } of separar(texto, ps)) {
      const [primeira, ...args] = limparInicio(palavras);
      if (!primeira) continue;
      const nome = nomeDe(primeira);

      if (nome === 'git') verGit(args);
      else if (nome === 'gh') verGh(args);
      else if (IRPARA.has(nome)) {
        pasta = resolverPasta(pasta, args.find((a) => a === '-' || !/^-/.test(a)) ?? '~');
      } else if (SHELLS.has(nome)) {
        const c = args.findIndex((a) => /^-[a-z]*c$/.test(a));
        if (c >= 0) analisar(args[c + 1] ?? '', false, nivel + 1);
        else if (heredoc) analisar(heredoc, false, nivel + 1);
      } else if (POWERSHELLS.has(nome)) {
        const c = args.findIndex((a) => /^-c(ommand)?$/i.test(a));
        if (c >= 0) analisar(args.slice(c + 1).join(' '), true, nivel + 1);
      } else if (nome === 'cmd') {
        const c = args.findIndex((a) => /^\/{1,2}c$/i.test(a));
        if (c >= 0) analisar(args.slice(c + 1).join(' '), false, nivel + 1);
      } else if (['eval', 'iex', 'invoke-expression'].includes(nome)) {
        analisar(args.join(' '), ps, nivel + 1);
      }
    }
  }

  analisar(comando, ferramenta === 'PowerShell');
  return resultado;
}

// --- Ligação com o Claude Code ------------------------------------------------------
const rodarGit = (pasta, ...args) =>
  spawnSync('git', ['-C', pasta, ...args], { encoding: 'utf8', windowsHide: true, timeout: 5000 });

const gitDeVerdade = {
  branchAtual(pasta) {
    const { status, stdout } = rodarGit(pasta, 'symbolic-ref', '--short', 'HEAD');
    return status === 0 ? stdout.trim() : null;
  },
  existeBranch: (pasta, nome) =>
    ['refs/heads/', 'refs/remotes/origin/'].some(
      (prefixo) => rodarGit(pasta, 'show-ref', '--verify', '--quiet', prefixo + nome).status === 0,
    ),
};

function principal() {
  let resultado;
  try {
    const evento = JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
    resultado = decidir({
      comando: evento.tool_input.command,
      cwd: evento.cwd,
      ferramenta: evento.tool_name,
      git: gitDeVerdade,
    });
  } catch {
    resultado = { decisao: 'ask', motivo: MOTIVOS.falha };
  }
  if (!resultado) return;
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: resultado.decisao,
        permissionDecisionReason: resultado.motivo,
      },
    }),
  );
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
)
  principal();
