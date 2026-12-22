// Ruleset da main: guarda no repositório uma cópia do que vale no GitHub.
//   pnpm ruleset:exportar               grava o ruleset do GitHub no arquivo
//   pnpm ruleset:aplicar                mostra o que mudaria no GitHub
//   pnpm ruleset:aplicar --confirmar    muda o GitHub
//
// Só roda na máquina local, nunca no CI. Usa só o que já vem no Node, porque a
// faxina o chama na pasta principal, que pode não ter node_modules.
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const executar = promisify(execFile);
const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const ARQUIVO = fileURLToPath(new URL('../.github/rulesets/proteger-main.json', import.meta.url));
const NOME = 'Proteger main';
const CAMPOS = ['bypass_actors', 'conditions', 'enforcement', 'name', 'rules', 'target'];

// --- Comparação -----------------------------------------------------------------
// Põe chaves e listas numa ordem fixa: num ruleset, a ordem não quer dizer nada.
function ordenar(valor) {
  if (Array.isArray(valor)) {
    const textos = valor.map((item) => JSON.stringify(ordenar(item)));
    return textos.sort().map((texto) => JSON.parse(texto));
  }
  if (valor && typeof valor === 'object') {
    const chaves = Object.keys(valor).sort();
    return Object.fromEntries(chaves.map((chave) => [chave, ordenar(valor[chave])]));
  }
  return valor;
}

// Fica só com o que é configuração; id, datas e links mudam sozinhos.
export function normalizar(ruleset) {
  const campos = CAMPOS.filter((campo) => campo in ruleset);
  return ordenar(Object.fromEntries(campos.map((campo) => [campo, ruleset[campo]])));
}

// Lista plana de "o que é" → valor, com um item por campo, regra e parâmetro.
function achatar(ruleset) {
  const { rules = [], ...campos } = normalizar(ruleset);
  const itens = new Map(Object.entries(campos));
  for (const { type, parameters = {} } of rules) {
    itens.set(`regra ${type}`, true);
    for (const [nome, valor] of Object.entries(parameters)) {
      itens.set(`regra ${type}, ${nome}`, valor);
    }
  }
  return itens;
}

export function diferencas(arquivo, github) {
  const [a, g] = [achatar(arquivo), achatar(github)];
  // Se a regra inteira falta num dos lados, os parâmetros dela são só repetição.
  const repetido = (nome) => {
    const regra = nome.split(', ')[0];
    return regra !== nome && a.has(regra) !== g.has(regra);
  };
  return [...new Set([...a.keys(), ...g.keys()])]
    .filter((nome) => !repetido(nome))
    .flatMap((nome) => {
      if (!g.has(nome)) return `${nome}: só no arquivo`;
      if (!a.has(nome)) return `${nome}: só no GitHub`;
      const [noArquivo, noGithub] = [JSON.stringify(a.get(nome)), JSON.stringify(g.get(nome))];
      return noArquivo === noGithub
        ? []
        : `${nome}: ${noArquivo} no arquivo, ${noGithub} no GitHub`;
    });
}

// --- Arquivo e GitHub -------------------------------------------------------------
export function lerArquivo() {
  return JSON.parse(readFileSync(ARQUIVO, 'utf8'));
}

async function api(argumentos, sinal) {
  const opcoes = { cwd: RAIZ, signal: sinal, windowsHide: true };
  return JSON.parse((await executar('gh', ['api', ...argumentos], opcoes)).stdout);
}

// null quando o GitHub não tem o ruleset: é diferente de não conseguir consultar.
export async function lerDoGithub(sinal) {
  const lista = await api(['repos/{owner}/{repo}/rulesets'], sinal);
  const achado = lista.find(({ name }) => name === NOME);
  if (!achado) return null;
  return api([`repos/{owner}/{repo}/rulesets/${achado.id}`], sinal);
}

// --- Comandos -------------------------------------------------------------------
async function exigirDoGithub() {
  const ruleset = await lerDoGithub();
  if (!ruleset) throw new Error(`O GitHub não tem um ruleset chamado "${NOME}".`);
  return ruleset;
}

async function exportar() {
  const ruleset = normalizar(await exigirDoGithub());
  writeFileSync(ARQUIVO, `${JSON.stringify(ruleset, null, 2)}\n`);
  console.log('Ruleset do GitHub gravado em .github/rulesets/proteger-main.json.');
}

async function aplicar(confirmado) {
  const github = await exigirDoGithub();
  const mudancas = diferencas(lerArquivo(), github);
  if (mudancas.length === 0) {
    console.log('O GitHub já está igual ao arquivo.');
    return;
  }
  console.log('Diferenças entre o arquivo e o GitHub:');
  for (const mudanca of mudancas) console.log(`  - ${mudanca}`);
  if (!confirmado) {
    console.log('Nada foi alterado. Para o GitHub ficar igual ao arquivo, rode com --confirmar.');
    return;
  }
  const caminho = `repos/{owner}/{repo}/rulesets/${github.id}`;
  await api(['--method', 'PUT', caminho, '--input', ARQUIVO]);
  const restantes = diferencas(lerArquivo(), await exigirDoGithub());
  if (restantes.length > 0) {
    throw new Error(`O GitHub aceitou, mas ainda há diferenças:\n${restantes.join('\n')}`);
  }
  console.log('Aplicado e conferido: o GitHub está igual ao arquivo.');
}

if (import.meta.main) {
  const [comando, ...opcoes] = process.argv.slice(2);
  try {
    if (comando === 'exportar') await exportar();
    else if (comando === 'aplicar') await aplicar(opcoes.includes('--confirmar'));
    else throw new Error('Use: ruleset.mjs exportar | aplicar [--confirmar]');
  } catch (erro) {
    console.error(erro.stderr || erro.message);
    process.exitCode = 1;
  }
}
