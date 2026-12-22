// Formatação automática: roda depois que o Claude edita ou cria um arquivo, e
// passa o Prettier só nele.
//
// O projeto é procurado a partir do arquivo, não da pasta da sessão, porque uma
// sessão pode editar arquivos de outra worktree.
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PRETTIER = join('node_modules', 'prettier', 'bin', 'prettier.cjs');

function nomeDoPacote(pasta) {
  const arquivo = join(pasta, 'package.json');
  try {
    return JSON.parse(readFileSync(arquivo, 'utf8')).name;
  } catch (erro) {
    throw new Error(`Não foi possível ler ${arquivo}: ${erro}`, { cause: erro });
  }
}

// Código 2 faz o Claude Code mostrar a mensagem ao Claude, que pode corrigir.
function avisar(mensagem) {
  console.error(mensagem);
  process.exitCode = 2;
}

// Pasta do projeto que contém o arquivo, ou null se ele for de outro projeto ou
// se os pacotes ainda não estiverem instalados.
export function raizDoPrettier(arquivo) {
  let pasta = dirname(arquivo);
  while (!existsSync(join(pasta, 'package.json'))) {
    if (dirname(pasta) === pasta) return null;
    pasta = dirname(pasta);
  }
  const esteProjeto = fileURLToPath(new URL('../..', import.meta.url));
  if (nomeDoPacote(pasta) !== nomeDoPacote(esteProjeto)) return null;
  return existsSync(join(pasta, PRETTIER)) ? pasta : null;
}

function principal() {
  const arquivo = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path;
  const raiz = arquivo && existsSync(arquivo) ? raizDoPrettier(arquivo) : null;
  if (!raiz) return;

  const { status, stderr } = spawnSync(
    process.execPath,
    [join(raiz, PRETTIER), '--write', '--ignore-unknown', '--log-level', 'warn', arquivo],
    { cwd: raiz, encoding: 'utf8' },
  );
  if (status !== 0) avisar(`O Prettier não conseguiu formatar ${arquivo}:\n${stderr}`);
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
  try {
    principal();
  } catch (erro) {
    avisar(erro.message);
  }
}
