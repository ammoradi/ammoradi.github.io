# Snapshot testing in the CI image

CI uses `mcr.microsoft.com/playwright:v1.64.1-noble`. Screenshots from Windows or a different Linux installation can render differently.

## Docker

From PowerShell in the worktree, run all browser tests:

```powershell
docker run --rm --platform linux/amd64 --ipc=host --mount "type=bind,source=$($PWD.Path),target=/work" --mount type=volume,target=/work/node_modules -w /work mcr.microsoft.com/playwright:v1.64.1-noble sh -c "npm ci && npm run test:ui:all"
```

Update snapshot images:

```powershell
docker run --rm --platform linux/amd64 --ipc=host --mount "type=bind,source=$($PWD.Path),target=/work" --mount type=volume,target=/work/node_modules -w /work mcr.microsoft.com/playwright:v1.64.1-noble sh -c "npm ci && npm run test:ui:all -- portfolio.visual --update-snapshots"
```

## WSL without Docker

WSL can run the same image in an isolated filesystem.

This requires WSL, internet access, several gigabytes of free space, and access to the WSL root account. The image is downloaded only on the first run and kept in `/var/tmp/portfolio-playwright-v1.64.1-noble` for later runs. The commands install the locked project dependencies inside a fresh copy of the worktree, regenerate the images, and compare them again before copying them back.

From PowerShell in the worktree, start a root shell with a private mount namespace:

```powershell
wsl -u root --exec unshare --mount --propagation private bash
```

In that shell, make sure `pwd` is the worktree root, then run:

```bash
set -euo pipefail
source_dir="$PWD"
cache_dir=/var/tmp/portfolio-playwright-v1.64.1-noble
image="$cache_dir/root"
if [ ! -x "$image/usr/bin/node" ]; then
  mkdir -p "$image"
  curl -fsSL https://github.com/google/go-containerregistry/releases/latest/download/go-containerregistry_Linux_x86_64.tar.gz | tar -xz -C "$cache_dir" crane
  "$cache_dir/crane" export --platform linux/amd64 mcr.microsoft.com/playwright:v1.64.1-noble - | tar -x -C "$image"
fi
work_dir=$(mktemp -d "$image/work.XXXXXX")
printf 'Temporary work directory: %s\n' "$work_dir"
mkdir -p "$image/dev" "$image/proc"
mount --rbind /dev "$image/dev"
mount -t proc proc "$image/proc"
cp -L --remove-destination /etc/resolv.conf "$image/etc/resolv.conf"
tar -C "$source_dir" --exclude='./.git' --exclude='./node_modules' --exclude='./dist' --exclude='./test-results' -cf - . | tar -xf - -C "$work_dir"
run() { chroot "$image" /usr/bin/env PLAYWRIGHT_BROWSERS_PATH=/ms-playwright bash -c "cd /${work_dir##*/} && $1"; }
run 'npm ci'
run 'npx playwright test e2e/snapshot --update-snapshots --workers=4'
run 'CI=1 npx playwright test e2e/snapshot --workers=4'
cp "$work_dir"/e2e/snapshot/portfolio.visual.spec.ts-snapshots/*.png "$source_dir/e2e/snapshot/portfolio.visual.spec.ts-snapshots/"
```

Exit the shell to release its private mounts. If a command fails, the shell exits automatically. Remove the printed `work.*` directory from WSL after confirming that it is inside the cached image; keep the image for the next run. Review the resulting PNGs in `e2e/snapshot/portfolio.visual.spec.ts-snapshots/` before committing them. If the lockfile or CI image version changes, use the new version and reinstall dependencies in the fresh work directory.
