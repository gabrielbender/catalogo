// Rode com: node --test ".claude/hooks/*.test.mjs"
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decidir } from './guarda.mjs';

// Repositório de mentira: a pasta principal está na main, e a worktree, numa branch.
const PRINCIPAL = 'D:/repo';
const WORKTREE = 'D:/wt';
const git = {
  branchAtual: (pasta) => ({ [PRINCIPAL]: 'main', [WORKTREE]: 'tarefa' })[pasta] ?? null,
  existeBranch: (_pasta, nome) => ['main', 'tarefa'].includes(nome),
};

function conferir(esperado, casos) {
  for (const [comando, opcoes = {}] of casos) {
    const { cwd = WORKTREE, ferramenta = 'Bash' } = opcoes;
    test(`${esperado ?? 'passa'}: [${ferramenta}, ${cwd}] ${comando}`, () => {
      const resultado = decidir({ comando, cwd, ferramenta, git });
      assert.equal(resultado?.decisao ?? null, esperado, resultado?.motivo);
    });
  }
}

const PS = { ferramenta: 'PowerShell' };
const NA_MAIN = { cwd: PRINCIPAL };

// Bloqueados -----------------------------------------------------------------
conferir('deny', [
  // merge de PR
  ['gh pr merge 12 --squash'],
  ['gh pr merge 12', PS],
  ['gh -R dono/repo pr merge 12'],
  ['gh pr -R dono/repo merge 12'],
  ['gh.exe pr merge'],
  ['"C:/Program Files/GitHub CLI/gh.exe" pr merge 12'],
  ['& "C:\\Program Files\\GitHub CLI\\gh.exe" pr merge 12', PS],
  ['gh pr checks 12 && gh pr merge 12'],
  ['gh pr checks 12; if ($?) { gh pr merge 12 }', PS],
  ['if true; then gh pr merge 12; fi'],
  ['gh pr checks 12\ngh pr merge 12'],
  ['gh pr \\\n  merge 12'],
  ['bash -c "gh pr merge 12"'],
  ['powershell -NoProfile -Command "gh pr merge 12"'],
  ['cmd //c gh pr merge 12'],
  ['echo "$(gh pr merge 12)"'],
  ['$r = gh pr merge 12', PS],
  ['echo 12 | xargs gh pr merge'],
  ['timeout 30 gh pr merge 12'],
  ['GH_TOKEN=x gh pr merge 12'],
  ['bash <<EOF\ngh pr merge 12\nEOF'],
  ['gh api -X PUT repos/dono/repo/pulls/12/merge'],
  ["gh api graphql -f query='mutation { mergePullRequest(input: {}) { clientMutationId } }'"],
  // commit na main
  ['git commit -m "x"', NA_MAIN],
  ['git commit -m "x"', { ...NA_MAIN, ...PS }],
  ['git -c user.name=x commit -m "x"', NA_MAIN],
  ['git add . && git commit -m "x"', NA_MAIN],
  ['cd D:/repo && git commit -m "x"'],
  ['cd /d/repo && git commit -m "x"'],
  ['Set-Location D:\\repo; git commit -m "x"', PS],
  ['git -C D:/repo commit -m "x"'],
  ['git switch main && git commit -m "x"'],
  ['git checkout README.md && git commit -m "x"', NA_MAIN],
  ['git cherry-pick abc123', NA_MAIN],
  ['git revert HEAD', NA_MAIN],
  ['git merge tarefa', NA_MAIN],
  // push forçado
  ['git push --force'],
  ['git push -f origin tarefa'],
  ['git push -uf origin tarefa'],
  ['git push --force-with-lease'],
  ['git push --force-with-lease=tarefa:abc'],
  ['git push origin +tarefa'],
  ['git push --mirror'],
  ['git commit -m "x" && git push --force'],
  ['git push --force', PS],
]);

// Pedem confirmação ------------------------------------------------------------
conferir('ask', [
  ['git commit -m "x"'],
  ['git commit -m "x"', PS],
  ['git commit --amend --no-edit'],
  ['git push'],
  ['git push -u origin tarefa'],
  ['git push -u origin tarefa 2>&1 | tail -3'],
  ['git push origin tarefa-f'],
  ['git push origin tarefa --follow-tags'],
  ['git -C D:/wt commit -m "x"', NA_MAIN],
  ['cd D:/wt && git commit -m "x"', NA_MAIN],
  ['git switch -c nova && git commit -m "x"', NA_MAIN],
  ['git checkout -b nova && git commit -m "x"', NA_MAIN],
  ['git switch tarefa && git commit -m "x"', NA_MAIN],
  // pasta que não dá para descobrir: na dúvida, pergunta
  ['cd "$PASTA" && git commit -m "x"', NA_MAIN],
  // a mensagem cita o que é proibido, mas é só texto
  ['git commit -m "bloqueia gh pr merge e git push --force"'],
  ["git commit -m \"$(cat <<'EOF'\nfeat: don't use (gh pr merge\ngit push --force\nEOF\n)\""],
  ["git commit -m @'\nIt's a test\ngh pr merge 1\n'@", PS],
]);

// Passam direto ----------------------------------------------------------------
conferir(null, [
  ['git status', NA_MAIN],
  ['git log --oneline -3 --grep commit', NA_MAIN],
  ['git add .', NA_MAIN],
  ['git pull --ff-only', NA_MAIN],
  ['git merge --ff-only origin/main', NA_MAIN],
  ['git merge origin/main'],
  ['git merge-base main HEAD', NA_MAIN],
  ['git help commit', NA_MAIN],
  ['git stash push -m "x"', NA_MAIN],
  ['git show HEAD@{1}'],
  ['gh pr view 12'],
  ['gh pr create --title "x" --body "não rode gh pr merge"'],
  ['gh pr list --search "merge"'],
  ['gh pr merge --help'],
  ['gh api repos/dono/repo/pulls/12'],
  ['echo "gh pr merge 12"'],
  ["grep -rn 'git push --force' docs"],
  ['# gh pr merge 12\nls'],
  ["cat > nota.md <<'EOF'\ngh pr merge 12\ngit push --force\nEOF"],
  ['powershell -NoProfile -ExecutionPolicy Bypass -File scripts/faxina.ps1 -Aplicar', NA_MAIN],
  ['Get-ChildItem | Where-Object { $_.Name -like "*.md" }', PS],
  ['ls -la'],
  [''],
]);

// O script de verdade, com git de verdade ----------------------------------------
const SCRIPT = fileURLToPath(new URL('./guarda.mjs', import.meta.url));
let pasta;

before(() => {
  pasta = mkdtempSync(join(tmpdir(), 'guarda-'));
  const rodar = (...args) => execFileSync('git', ['-C', pasta, ...args], { stdio: 'pipe' });
  rodar('init', '-q', '-b', 'main');
  rodar('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-q', '--allow-empty', '-m', 'x');
  rodar('worktree', 'add', '-q', join(pasta, 'wt'), '-b', 'tarefa');
});
after(() => rmSync(pasta, { recursive: true, force: true }));

function executar(entrada) {
  const { status, stdout } = spawnSync('node', [SCRIPT], { input: entrada, encoding: 'utf8' });
  assert.equal(status, 0);
  return stdout ? JSON.parse(stdout).hookSpecificOutput : null;
}
const evento = (command, cwd) =>
  JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd });

test('script: bloqueia commit na main e explica o motivo', () => {
  const saida = executar(evento('git commit -m x', pasta));
  assert.equal(saida.hookEventName, 'PreToolUse');
  assert.equal(saida.permissionDecision, 'deny');
  assert.match(saida.permissionDecisionReason, /main/);
});
test('script: pede confirmação para commit na worktree', () => {
  assert.equal(executar(evento('git commit -m x', join(pasta, 'wt'))).permissionDecision, 'ask');
});
test('script: não diz nada quando o comando é livre', () => {
  assert.equal(executar(evento('git status', pasta)), null);
});
test('script: entrada ilegível pede confirmação, em vez de liberar', () => {
  assert.equal(executar('isto não é JSON').permissionDecision, 'ask');
});
