# AI Agent Configuration Management
# 共有ディレクトリとシンボリックリンクを使用して設定ファイルを管理

# 変数定義
config_repo := "https://github.com/tanusuke11/dotfile-ai-agent.git"
config_prefix := "/home/ubuntu/projects/.dotfile-ai-agent"
config_remote := "dotfile-origin"

# 管理対象ファイル・ディレクトリ
config_files := ".claude .gemini .github .vscode .aiexclude .copilotignore"

# 初回セットアップ（共有ディレクトリのクローン）
dotfile-init:
    #!/usr/bin/env bash
    current_project_root=$(pwd)
    echo "Setting up AI agent configuration..."
    mkdir -p "$(dirname {{config_prefix}})"
    if [ ! -d "{{config_prefix}}" ]; then
        echo "Cloning configuration repository..."
        git clone {{config_repo}} {{config_prefix}}
    else
        echo "Configuration directory already exists, pulling latest changes..."
        cd {{config_prefix}} && git pull origin main
    fi
    cd "$current_project_root"
    echo "Creating symbolic links..."
    just _create-symlinks
    echo "Setup complete!"

# 設定ファイルの最新版を取得
dotfile-pull:
    #!/usr/bin/env bash
    echo "Pulling latest AI agent configuration..."
    cd {{config_prefix}} && git pull origin main
    echo "Configuration updated!"

# 設定ファイルの変更をプッシュ
dotfile-push message="Update AI agent configuration":
    #!/usr/bin/env bash
    echo "Pushing AI agent configuration changes..."
    cd {{config_prefix}} && git add -A
    cd {{config_prefix}} && git commit -m "{{message}}" || echo "No changes to commit"
    cd {{config_prefix}} && git push origin main
    echo "Configuration pushed!"

# 設定ファイルの状態確認
dotfile-status:
    #!/usr/bin/env bash
    echo "AI Agent configuration status:"
    echo "================================"
    cd {{config_prefix}} && git status
    echo ""
    echo "Symlinks status:"
    for file in {{config_files}}; do
        if [ -L "$file" ]; then
            echo "  $file -> $(readlink "$file")"
        fi
    done

# 設定ファイルの差分確認
dotfile-diff:
    #!/usr/bin/env bash
    echo "AI Agent configuration differences:"
    echo "==================================="
    cd {{config_prefix}} && git diff

# 設定ファイルのリセット（注意：変更が失われます）
dotfile-reset:
    #!/usr/bin/env bash
    echo "Resetting AI agent configuration..."
    echo "WARNING: This will discard all local changes!"
    read -p "Are you sure? (y/N): " confirm && [ "$confirm" = "y" ] || exit 1
    cd {{config_prefix}} && git reset --hard HEAD && git clean -fd
    echo "Configuration reset complete!"

# シンボリックリンクの作成（内部使用）
_create-symlinks:
    #!/usr/bin/env bash
    echo "Creating symbolic links..."
    for file in {{config_files}}; do
        if [ -e "{{config_prefix}}/$file" ]; then
            ln -sf "{{config_prefix}}/$file" "$file" 2>/dev/null || true
            echo "  Created symlink: $file -> {{config_prefix}}/$file"
        fi
    done
    echo "Symbolic links created!"

# シンボリックリンクの削除
dotfile-clean:
    #!/usr/bin/env bash
    echo "Removing symbolic links..."
    for file in {{config_files}}; do
        if [ -L "$file" ]; then
            rm -f "$file"
            echo "  Removed symlink: $file"
        fi
        if [ -e "$file" ]; then
            rm -rf "$file"
            echo "  Removed file: $file"
        fi
    done
    echo "Symbolic links removed!"

# 設定ディレクトリをVS Codeで開く
dotfile-code:
    #!/usr/bin/env bash
    echo "Opening config directory in VS Code..."
    code {{config_prefix}}