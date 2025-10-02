# AI Agent Configuration Management
# Call scripts from .dotfile-ai-agent/scripts directory

# Pull configuration updates from remote and copy to project root
dotfile-pull:
    chmod +x .dotfile-ai-agent/scripts/pull.sh
    .dotfile-ai-agent/scripts/pull.sh

# Copy project settings to submodule and push changes to remote
dotfile-push:
    chmod +x .dotfile-ai-agent/scripts/push.sh
    .dotfile-ai-agent/scripts/push.sh

# Sync submodules only (local sync, no file copying)
dotfile-sync:
    chmod +x .dotfile-ai-agent/scripts/sync.sh
    .dotfile-ai-agent/scripts/sync.sh

# Add file to manifest
dotfile-add path:
    chmod +x .dotfile-ai-agent/scripts/add.sh
    .dotfile-ai-agent/scripts/add.sh "{{path}}"

# Install dependencies
dotfile-dependency:
    chmod +x .dotfile-ai-agent/scripts/dependency.sh
    .dotfile-ai-agent/scripts/dependency.sh