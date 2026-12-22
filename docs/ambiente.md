# Ambiente de desenvolvimento

Como preparar uma máquina Windows para este projeto. Tudo fica no `D:`, porque o `C:` do usuário tem pouco espaço. Em outra máquina, troque o caminho.

| Ferramenta | Para que serve | Onde fica |
| --- | --- | --- |
| mise | Lê o `.node-version` e usa o Node certo em cada pasta | `D:\dev\mise` |
| pnpm | Instala os pacotes do projeto | `D:\dev\pnpm` |
| Chromium do Playwright | Roda os testes no navegador | `D:\dev\ms-playwright` |

## Antes de começar

- **Git** e **Node 24 ou mais novo**, instalado do jeito comum no Windows. Ele roda o instalador do pnpm (passo 3) e atende as pastas sem `.node-version`.
- **O repositório clonado** no `D:`.
- **Google Chrome**, só para o `pnpm lighthouse`.

## 1. Variáveis de ambiente

Vêm antes de qualquer instalação. Sem elas, as ferramentas gravam no `C:`.

```powershell
$variaveis = [ordered]@{
  MISE_DATA_DIR            = 'D:\dev\mise\data'
  MISE_INSTALL_STORE_DIR   = 'D:\dev\mise\i'
  MISE_CACHE_DIR           = 'D:\dev\mise\cache'
  MISE_STATE_DIR           = 'D:\dev\mise\state'
  MISE_CONFIG_DIR          = 'D:\dev\mise\config'
  MISE_TMP_DIR             = 'D:\dev\mise\tmp'
  PNPM_HOME                = 'D:\dev\pnpm'
  PNPM_CONFIG_HOME         = 'D:\dev\pnpm\config'
  PLAYWRIGHT_BROWSERS_PATH = 'D:\dev\ms-playwright'
  npm_config_cache         = 'D:\dev\npm-cache'
  ASTRO_TELEMETRY_DISABLED = '1'
}
foreach ($nome in $variaveis.Keys) {
  [Environment]::SetEnvironmentVariable($nome, $variaveis[$nome], 'User')
  Set-Item "env:$nome" $variaveis[$nome]
}
New-Item -ItemType Directory -Force D:\dev\mise\tmp, D:\dev\pnpm\config | Out-Null
```

## 2. mise

```powershell
$env:MISE_INSTALL_PATH = 'D:\dev\mise\bin\mise.exe'
irm https://mise.run/powershell | iex
mise settings add idiomatic_version_file_enable_tools node
```

Se o comando `mise` não for encontrado, abra outro terminal. A última linha liga a leitura do `.node-version`, que vem desligada.

## 3. pnpm

O `PNPM_HOME` não move o cache nem o estado. Eles precisam do arquivo `D:\dev\pnpm\config\config.yaml`:

```yaml
storeDir: D:/dev/pnpm/store
cacheDir: D:/dev/pnpm/cache
stateDir: D:/dev/pnpm/state
```

O pnpm também cria três pastas de trava no `C:`, e o Vitest cria uma, com um código de acesso local. Nenhum dos dois tem opção conhecida para mudar o lugar, então junções as levam para o `D:`. Se as pastas já existirem, confira o conteúdo e apague-as antes: as do pnpm só têm arquivos `.lock` vazios, e a do Vitest, só o `.vitest-secret-token`, que ele recria.

```powershell
foreach ($nome in 'pnpm-dir-locks', 'pnpm-modules-swaps', 'pnpm-store-operation-locks') {
  New-Item -ItemType Directory -Force "D:\dev\pnpm\travas\$nome" | Out-Null
  New-Item -ItemType Junction -Path "$env:LOCALAPPDATA\$nome" -Target "D:\dev\pnpm\travas\$nome"
}
New-Item -ItemType Directory -Force D:\dev\vitest | Out-Null
New-Item -ItemType Junction -Path "$env:LOCALAPPDATA\vitest" -Target D:\dev\vitest
npx get-pnpm 12.30.1
```

Dentro do projeto, o pnpm troca sozinho para a versão do campo `packageManager` do `package.json`.

## 4. Path do sistema

O Path do sistema vem antes do Path do usuário, então o Node de `C:\Program Files` venceria sempre. As duas pastas do mise precisam vir primeiro. Num PowerShell aberto como administrador:

```powershell
$novas = 'D:\dev\mise\data\shims', 'D:\dev\mise\bin'
$chave = 'HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Environment'
$atual = (Get-Item $chave).GetValue('Path', '', 'DoNotExpandEnvironmentNames')
$copia = 'D:\dev\mise\path-do-sistema-antes.txt'
if (-not (Test-Path $copia)) { [IO.File]::WriteAllText($copia, $atual) }
$resto = $atual -split ';' | Where-Object { $_ -and $novas -notcontains $_.TrimEnd('\') }
Set-ItemProperty $chave -Name Path -Type ExpandString -Value (($novas + $resto) -join ';')
# Gravar uma variável por aqui avisa o Windows de que o ambiente mudou.
[Environment]::SetEnvironmentVariable('MISE_DATA_DIR', 'D:\dev\mise\data', 'User')
```

As **duas** pastas são necessárias: os atalhos em `shims` chamam o `mise.exe`, que está em `bin`. Sem ela, todo comando `node` falha, inclusive a guarda de comandos do Claude. Para desfazer, tire as duas do começo do Path.

Depois, feche e abra o Orca e os terminais. Se a versão do Node continuar errada, reinicie o Windows.

## 5. Orca

As worktrees deste projeto ficam em `D:/dev/orca-workspaces`. Confira o campo `worktreeBasePath` em `orca project setups --json` antes de criar a primeira.

## 6. Projeto

Na pasta do projeto. O `pnpm install` se repete em cada worktree nova.

```powershell
mise install
pnpm install
pnpm exec playwright install chromium
pnpm verificar
```

## Trocar a versão do Node

Instale a versão nova **antes** de editar o `.node-version`:

```powershell
mise install node@<versão>
```

Na ordem contrária, o atalho do mise tenta baixar o Node dentro da guarda de comandos. Se isso falhar ou demorar, todo comando de terminal do Claude fica bloqueado. Para destravar, rode `mise install` no seu terminal, na pasta do projeto.

Depois, atualize o `.node-version`, o `engines` do `package.json` se a versão principal mudar, e o `@types/node`. O `pnpm test` aponta o que faltou nos dois primeiros.

## Conferir

| Comando | Na pasta do projeto | Fora dela |
| --- | --- | --- |
| `node --version` | a versão do `.node-version` | a do Node instalado no Windows |
| `pnpm --version` | a versão do `packageManager` | a instalada no passo 3 |
| `pnpm store path` | uma pasta no `D:` | uma pasta no `D:` |
