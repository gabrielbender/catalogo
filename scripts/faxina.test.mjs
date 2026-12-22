// O defeito que motivou estes testes é do PowerShell 5.1, então só rodam no Windows.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const executar = promisify(execFile);
const SCRIPT = fileURLToPath(new URL('./faxina.ps1', import.meta.url));
const REPOSITORIO = dirname(dirname(SCRIPT));
const OUTRO_COMMIT = '0'.repeat(40);

// Cria um repositório com a worktree "tarefa" e roda a faxina nele, com um `gh`
// falso. `gh` recebe o último commit da branch e devolve os PRs, ou null para falhar.
// O `node` também é falso: diz qual script a faxina chamou, sem ir à internet.
async function faxina(t, gh) {
  mkdirSync(join(REPOSITORIO, '.tmp'), { recursive: true });
  const pasta = mkdtempSync(join(REPOSITORIO, '.tmp', 'faxina-'));
  t.after(() => rmSync(pasta, { recursive: true, force: true, maxRetries: 5 }));

  const principal = join(pasta, 'principal');
  const remoto = join(pasta, 'remoto.git');
  const git = async (...args) => (await executar('git', args)).stdout.trim();
  await git('init', '--quiet', '--bare', '-b', 'main', remoto);
  await git('init', '--quiet', '-b', 'main', principal);
  const autor = ['-c', 'user.name=Teste', '-c', 'user.email=teste@example.com'];
  await git('-C', principal, ...autor, 'commit', '--quiet', '--allow-empty', '-m', 'inicio');
  await git('-C', principal, 'remote', 'add', 'origin', remoto);
  await git('-C', principal, 'push', '--quiet', '-u', 'origin', 'main');
  await git('-C', principal, 'worktree', 'add', '--quiet', '-b', 'tarefa', join(pasta, 'tarefa'));

  const prs = gh(await git('-C', principal, 'rev-parse', 'tarefa'));
  const falsos = join(pasta, 'falsos');
  mkdirSync(falsos);
  writeFileSync(join(falsos, 'prs.json'), JSON.stringify(prs));
  writeFileSync(join(falsos, 'gh.cmd'), prs ? '@type "%~dp0prs.json"\r\n' : '@exit /b 1\r\n');
  writeFileSync(join(falsos, 'node.cmd'), '@echo chamou %~nx1\r\n');

  const { stdout } = await executar(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT],
    { cwd: principal, env: { ...process.env, PATH: `${falsos}${delimiter}${process.env.PATH}` } },
  );
  return stdout;
}

describe('faxina', { concurrency: true, skip: process.platform !== 'win32' }, () => {
  test('mantém a worktree com um PR mesclado e outro aberto', async (t) => {
    const saida = await faxina(t, (ponta) => [
      { number: 10, state: 'OPEN', headRefOid: ponta },
      { number: 9, state: 'MERGED', headRefOid: OUTRO_COMMIT },
    ]);
    assert.match(saida, /tarefa — PR #10 ainda aberto/);
    assert.doesNotMatch(saida, /pode remover/);
  });

  test('mantém a worktree com PR aberto, mesmo que outro PR tenha mesclado o mesmo commit', async (t) => {
    const saida = await faxina(t, (ponta) => [
      { number: 10, state: 'OPEN', headRefOid: ponta },
      { number: 9, state: 'MERGED', headRefOid: ponta },
    ]);
    assert.match(saida, /tarefa — PR #10 ainda aberto/);
    assert.doesNotMatch(saida, /pode remover/);
  });

  test('mantém a worktree se o PR aberto tem commits mais novos no GitHub', async (t) => {
    const saida = await faxina(t, (ponta) => [
      { number: 10, state: 'OPEN', headRefOid: OUTRO_COMMIT },
      { number: 9, state: 'MERGED', headRefOid: ponta },
    ]);
    assert.match(saida, /tarefa — PR #10 ainda aberto/);
    assert.doesNotMatch(saida, /pode remover/);
  });

  test('com vários PRs, aponta só o que foi mesclado no último commit', async (t) => {
    const saida = await faxina(t, (ponta) => [
      { number: 10, state: 'MERGED', headRefOid: ponta },
      { number: 9, state: 'MERGED', headRefOid: OUTRO_COMMIT },
    ]);
    assert.match(saida, /pode remover: tarefa \(PR #10 mesclado\)/);
  });

  test('com um só PR, já mesclado, a worktree pode ser removida', async (t) => {
    const saida = await faxina(t, (ponta) => [{ number: 9, state: 'MERGED', headRefOid: ponta }]);
    assert.match(saida, /pode remover: tarefa \(PR #9 mesclado\)/);
  });

  test('mostra os avisos quando há algo a limpar', async (t) => {
    const saida = await faxina(t, (ponta) => [{ number: 9, state: 'MERGED', headRefOid: ponta }]);
    assert.match(saida, /Aviso: chamou avisos\.mjs/);
  });

  test('mostra os avisos mesmo sem nada a limpar', async (t) => {
    const saida = await faxina(t, () => []);
    assert.match(saida, /nada a limpar/);
    assert.match(saida, /Aviso: chamou avisos\.mjs/);
  });

  test('sem PR, mantém a worktree', async (t) => {
    assert.match(await faxina(t, () => []), /tarefa — sem PR/);
  });

  test('se a consulta ao GitHub falhar, mantém a worktree', async (t) => {
    assert.match(await faxina(t, () => null), /tarefa — não consegui consultar os PRs/);
  });
});
