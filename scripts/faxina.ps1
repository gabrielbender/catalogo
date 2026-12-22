<#
.SYNOPSIS
  Faxina das worktrees: remove as que já entraram na main e atualiza a main.

.DESCRIPTION
  Roda a partir da pasta principal do repositório. Para cada worktree, só
  remove quando as quatro condições valem:
    1. nenhum PR da branch dela está aberto;
    2. existe um PR mesclado (MERGED) para a branch dela;
    3. o último commit desse PR é o mesmo da branch local (nada ficou de fora);
    4. não há mudança sem commit na worktree.
  Sem -Aplicar, só mostra o relatório e não muda nada. O relatório também avisa
  quando o Node está desatualizado ou o ruleset do GitHub não bate com o arquivo.

.PARAMETER Aplicar
  Remove as worktrees aprovadas (orca worktree rm), apaga as branches locais
  e atualiza a main (git pull --ff-only).

.PARAMETER Hook
  Modo do hook de início de sessão: fica em silêncio fora da pasta principal
  e nunca falha a sessão.

.EXAMPLE
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts/faxina.ps1
  powershell -NoProfile -ExecutionPolicy Bypass -File scripts/faxina.ps1 -Aplicar
#>
param(
  [switch]$Aplicar,
  [switch]$Hook
)

[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
# 'Continue' de propósito: no PowerShell 5.1, 'Stop' transforma qualquer texto
# que o git escreve no stderr em erro fatal. As falhas são tratadas pelo
# $LASTEXITCODE de cada comando.
$ErrorActionPreference = 'Continue'

function Normalizar-Caminho([string]$caminho) {
  return ($caminho -replace '\\', '/').TrimEnd('/').ToLowerInvariant()
}

function Sair([int]$codigo) {
  if ($Hook) { exit 0 } else { exit $codigo }
}

# Node desatualizado e ruleset diferente do arquivo. Sem internet, o próprio
# script avisa em poucos segundos; ele nunca para a faxina.
function Mostrar-Avisos {
  node (Join-Path $PSScriptRoot 'avisos.mjs') | ForEach-Object { Write-Output "Aviso: $_" }
}

# --- Onde estamos -----------------------------------------------------------
$gitComum = git rev-parse --path-format=absolute --git-common-dir 2>$null
if ($LASTEXITCODE -ne 0) {
  if (-not $Hook) { Write-Output 'Faxina: esta pasta não é um repositório git.' }
  Sair 1
}
$pastaPrincipal = Split-Path -Parent $gitComum
$pastaAtual = git rev-parse --show-toplevel
if ((Normalizar-Caminho $pastaAtual) -ne (Normalizar-Caminho $pastaPrincipal)) {
  if (-not $Hook) {
    Write-Output "Faxina: rode a partir da pasta principal ($pastaPrincipal). Uma worktree não consegue remover a si mesma."
  }
  Sair 1
}

# --- Estado do GitHub -------------------------------------------------------
git fetch --prune --quiet 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Output 'Faxina: não consegui falar com o GitHub (git fetch falhou). Nada foi feito.'
  Sair 1
}

# --- Worktrees --------------------------------------------------------------
$worktrees = @()
$atual = $null
foreach ($linha in (git worktree list --porcelain)) {
  if ($linha -like 'worktree *') {
    if ($atual) { $worktrees += $atual }
    $atual = [ordered]@{ Caminho = $linha.Substring(9); Branch = $null }
  } elseif ($linha -like 'branch refs/heads/*') {
    $atual.Branch = $linha.Substring(18)
  }
}
if ($atual) { $worktrees += $atual }

$aprovadas = @()
$puladas = @()

foreach ($wt in $worktrees) {
  if ((Normalizar-Caminho $wt.Caminho) -eq (Normalizar-Caminho $pastaPrincipal)) { continue }
  $nome = $wt.Caminho
  if (-not $wt.Branch) {
    $puladas += "$nome — sem branch (HEAD solto)"
    continue
  }
  $branch = $wt.Branch
  $ponta = git rev-parse $branch

  $resposta = gh pr list --head $branch --state all --limit 20 --json number,state,headRefOid
  if ($LASTEXITCODE -ne 0) {
    $puladas += "$branch — não consegui consultar os PRs no GitHub"
    continue
  }
  # No PowerShell 5.1, o ConvertFrom-Json entrega a lista como um item só. O
  # ForEach-Object separa os PRs; sem ele, um PR aberto passaria por mesclado.
  $prs = @($resposta | ConvertFrom-Json | ForEach-Object { $_ })
  # O PR aberto vem primeiro: ele impede a remoção, mesmo que outro PR da mesma
  # branch já tenha sido mesclado.
  $aberto = $prs | Where-Object { $_.state -eq 'OPEN' } | Select-Object -First 1
  if ($aberto) {
    $puladas += "$branch — PR #$($aberto.number) ainda aberto"
    continue
  }
  $mesclado = $prs | Where-Object { $_.state -eq 'MERGED' -and $_.headRefOid -eq $ponta } | Select-Object -First 1
  if (-not $mesclado) {
    $outroMesclado = $prs | Where-Object { $_.state -eq 'MERGED' } | Select-Object -First 1
    if ($outroMesclado) {
      $puladas += "$branch — tem commit local que não entrou no PR #$($outroMesclado.number)"
    } else {
      $puladas += "$branch — sem PR"
    }
    continue
  }

  $sujeira = git -C $wt.Caminho status --porcelain
  if ($sujeira) {
    $puladas += "$branch — PR #$($mesclado.number) mesclado, mas a worktree tem mudanças sem commit"
    continue
  }

  $aprovadas += [ordered]@{ Caminho = $wt.Caminho; Branch = $branch; Pr = $mesclado.number }
}

# --- main -------------------------------------------------------------------
$branchPrincipal = git rev-parse --abbrev-ref HEAD
$mainSuja = [bool](git status --porcelain)
$atras = [int](git rev-list --count 'HEAD..origin/main')

# --- Relatório ou execução --------------------------------------------------
$linhas = @()
if (-not $Aplicar) {
  if ($aprovadas.Count -eq 0 -and $atras -eq 0) {
    Write-Output 'Faxina: nada a limpar, e a main está atualizada.'
    if ($puladas.Count -gt 0) {
      Write-Output 'Worktrees mantidas:'
      $puladas | ForEach-Object { Write-Output "  - $_" }
    }
    Mostrar-Avisos
    Sair 0
  }
  $linhas += 'Faxina (só relatório, nada foi alterado):'
  foreach ($a in $aprovadas) { $linhas += "  - pode remover: $($a.Branch) (PR #$($a.Pr) mesclado)" }
  foreach ($p in $puladas) { $linhas += "  - mantida: $p" }
  if ($atras -gt 0) { $linhas += "  - a main local está $atras commit(s) atrás do GitHub" }
  $linhas += 'Para aplicar: scripts/faxina.ps1 -Aplicar (a partir da pasta principal).'
  $linhas | ForEach-Object { Write-Output $_ }
  Mostrar-Avisos
  Sair 0
}

$falhas = 0
foreach ($a in $aprovadas) {
  orca worktree rm --worktree "path:$($a.Caminho)" | Out-Null
  if ($LASTEXITCODE -ne 0) {
    $linhas += "  - FALHOU ao remover a worktree $($a.Branch); a branch foi mantida"
    $falhas++
    continue
  }
  git branch -D $a.Branch | Out-Null
  if ($LASTEXITCODE -ne 0) {
    $linhas += "  - worktree removida, mas FALHOU ao apagar a branch $($a.Branch)"
    $falhas++
    continue
  }
  $linhas += "  - removida: $($a.Branch) (PR #$($a.Pr))"
}
foreach ($p in $puladas) { $linhas += "  - mantida: $p" }

if ($branchPrincipal -ne 'main') {
  $linhas += "  - main não atualizada: a pasta principal está na branch $branchPrincipal"
} elseif ($mainSuja) {
  $linhas += '  - main não atualizada: há mudanças sem commit na pasta principal'
} elseif ($atras -gt 0) {
  git pull --ff-only --quiet
  if ($LASTEXITCODE -eq 0) {
    $linhas += "  - main atualizada ($atras commit(s) novos)"
  } else {
    $linhas += '  - FALHOU ao atualizar a main (git pull --ff-only)'
    $falhas++
  }
} else {
  $linhas += '  - main já estava atualizada'
}

Write-Output 'Faxina aplicada:'
$linhas | ForEach-Object { Write-Output $_ }
if ($falhas -gt 0) { Sair 1 } else { Sair 0 }
