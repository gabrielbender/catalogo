// Avisos do relatório da faxina: Node desatualizado e ruleset diferente do arquivo.
// Nunca falha: sem internet, diz o que não conseguiu conferir e segue. Usa só o
// que já vem no Node, porque a pasta principal pode não ter node_modules.
import { readFileSync } from 'node:fs';
import { diferencas, lerArquivo, lerDoGithub } from './ruleset.mjs';

const LIMITE_MS = 5000;

// --- Node -----------------------------------------------------------------------
const numeros = (versao) => versao.replace(/^v/, '').split('.').map(Number);

function comparar(a, b) {
  const [x, y] = [numeros(a), numeros(b)];
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}

// Avisa só do que importa: LTS de número maior ou correção de segurança na linha
// em uso. Avisar de toda versão nova seria ruído, porque saem várias por mês.
export function avisoDeNode(atual, lancamentos) {
  const novas = lancamentos
    .filter(({ version }) => /^v\d+\.\d+\.\d+$/.test(version) && comparar(version, atual) > 0)
    .sort((a, b) => comparar(b.version, a.version));
  const linha = numeros(atual)[0];
  const daLinha = novas.filter(({ version }) => numeros(version)[0] === linha);
  const avisos = [];
  if (daLinha.some(({ security }) => security)) {
    avisos.push(`correção de segurança na ${daLinha[0].version.slice(1)}`);
  }
  const lts = novas.find(({ version, lts }) => lts && numeros(version)[0] > linha);
  if (lts) avisos.push(`LTS nova, a ${lts.version.slice(1)}`);
  if (avisos.length === 0) return null;
  return `Node ${atual} desatualizado: ${avisos.join('; ')}. Como trocar: docs/ambiente.md`;
}

async function conferirNode(sinal) {
  const atual = readFileSync(new URL('../.node-version', import.meta.url), 'utf8').trim();
  const resposta = await fetch('https://nodejs.org/dist/index.json', { signal: sinal });
  return avisoDeNode(atual, await resposta.json());
}

// --- Ruleset --------------------------------------------------------------------
export function avisoDeRuleset(arquivo, github) {
  if (!github) return `o GitHub não tem o ruleset "${arquivo.name}": a main está sem proteção`;
  const lista = diferencas(arquivo, github);
  if (lista.length === 0) return null;
  return `o ruleset do GitHub está diferente do arquivo do repositório: ${lista.join('; ')}`;
}

async function conferirRuleset(sinal) {
  return avisoDeRuleset(lerArquivo(), await lerDoGithub(sinal));
}

// --- Juntar ---------------------------------------------------------------------
// Faz as consultas ao mesmo tempo, cada uma com o mesmo limite.
export async function juntarAvisos(consultas, limite = LIMITE_MS) {
  const conferir = async ([nome, consultar]) => {
    const controle = new AbortController();
    let relogio;
    const tempoEsgotado = new Promise((_, rejeitar) => {
      relogio = setTimeout(() => {
        controle.abort();
        rejeitar(new Error('tempo esgotado'));
      }, limite);
    });
    try {
      return await Promise.race([consultar(controle.signal), tempoEsgotado]);
    } catch {
      return `não consegui conferir: ${nome}`;
    } finally {
      clearTimeout(relogio);
    }
  };
  return (await Promise.all(Object.entries(consultas).map(conferir))).filter(Boolean);
}

if (import.meta.main) {
  const avisos = await juntarAvisos({ Node: conferirNode, ruleset: conferirRuleset });
  // Sai na hora: uma conexão cancelada ainda seguraria o processo por segundos.
  process.stdout.write(avisos.map((aviso) => `${aviso}\n`).join(''), () => process.exit());
}
