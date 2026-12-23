#!/usr/bin/env bash
# Run Bruno locally (macOS / Linux), without Docker.
#
#   ./scripts/run-local.sh               set up if needed, then start the app
#   ./scripts/run-local.sh --watch       same, with hot-reload of the electron main process
#   ./scripts/run-local.sh --setup       force a clean reinstall and rebuild first
#   ./scripts/run-local.sh --setup-only  set up, but don't start the app
#
# The Node version comes from .nvmrc. If the node on PATH differs, the official build
# is downloaded to ~/.cache/bruno-node; the system installation is left untouched.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

DEV_SCRIPT="dev"
FORCE_SETUP=0
SETUP_ONLY=0

for arg in "$@"; do
  case "$arg" in
    --watch) DEV_SCRIPT="dev:watch" ;;
    --setup) FORCE_SETUP=1 ;;
    --setup-only) SETUP_ONLY=1 ;;
    -h | --help)
      sed -n '2,10p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *)
      echo "Unknown option: $arg (see --help)" >&2
      exit 1
      ;;
  esac
done

NODE_VERSION="$(tr -d '[:space:]' < .nvmrc)"
NODE_VERSION="v${NODE_VERSION#v}"

install_node() {
  local os arch name cache_dir tmp_dir base_url

  case "$(uname -s)" in
    Darwin) os="darwin" ;;
    Linux) os="linux" ;;
    *)
      echo "Unsupported OS. Install Node $NODE_VERSION manually, then run: node scripts/setup.js && npm run dev" >&2
      exit 1
      ;;
  esac

  case "$(uname -m)" in
    arm64 | aarch64) arch="arm64" ;;
    x86_64) arch="x64" ;;
    *)
      echo "Unsupported architecture: $(uname -m)" >&2
      exit 1
      ;;
  esac

  name="node-$NODE_VERSION-$os-$arch"
  cache_dir="${XDG_CACHE_HOME:-$HOME/.cache}/bruno-node"

  if [[ ! -x "$cache_dir/$name/bin/node" ]]; then
    echo "==> Downloading Node $NODE_VERSION to $cache_dir"
    base_url="https://nodejs.org/dist/$NODE_VERSION"
    mkdir -p "$cache_dir"
    tmp_dir="$(mktemp -d "$cache_dir/download.XXXXXX")"

    curl -fL --progress-bar -o "$tmp_dir/$name.tar.gz" "$base_url/$name.tar.gz"
    curl -fsSL -o "$tmp_dir/SHASUMS256.txt" "$base_url/SHASUMS256.txt"

    if command -v shasum > /dev/null; then
      (cd "$tmp_dir" && grep " $name.tar.gz\$" SHASUMS256.txt | shasum -a 256 -c -)
    else
      (cd "$tmp_dir" && grep " $name.tar.gz\$" SHASUMS256.txt | sha256sum -c -)
    fi

    tar -xzf "$tmp_dir/$name.tar.gz" -C "$tmp_dir"
    rm -rf "${cache_dir:?}/$name"
    mv "$tmp_dir/$name" "$cache_dir/$name"
    rm -rf "$tmp_dir"
  fi

  export PATH="$cache_dir/$name/bin:$PATH"
}

if [[ "$(node -v 2> /dev/null || true)" != "$NODE_VERSION" ]]; then
  install_node
fi

echo "==> Using Node $(node -v), npm $(npm -v)"

# Written after a successful setup. It lives in node_modules, so removing
# node_modules also triggers a new setup.
STAMP="node_modules/.bruno-local-setup"
FINGERPRINT="$NODE_VERSION $(cksum package-lock.json | cut -d ' ' -f 1)"

if [[ $FORCE_SETUP -eq 1 || ! -f "$STAMP" || "$(cat "$STAMP")" != "$FINGERPRINT" ]]; then
  echo "==> Installing dependencies and building packages (takes several minutes)"
  # Not `npm run setup`: npm would pass user settings such as `allow-scripts` from ~/.npmrc
  # to the nested `npm i` as environment variables, which it rejects (EALLOWSCRIPTS)
  unset npm_config_allow_scripts
  node scripts/setup.js
  # Recomputed because npm install may rewrite package-lock.json
  echo "$NODE_VERSION $(cksum package-lock.json | cut -d ' ' -f 1)" > "$STAMP"
else
  echo "==> Dependencies are up to date (use --setup to reinstall)"
fi

if [[ $SETUP_ONLY -eq 1 ]]; then
  echo "==> Setup done"
  exit 0
fi

echo "==> Starting Bruno (Ctrl+C to stop)"
exec npm run "$DEV_SCRIPT"
