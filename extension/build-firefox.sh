#!/bin/sh
set -eu

source_dir=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
build_dir="$source_dir/dist/firefox"
package_path="$source_dir/dist/tabi-firefox.xpi"

rm -rf "$build_dir"
mkdir -p "$build_dir"
cp "$source_dir/background.js" \
  "$source_dir/content.js" \
  "$source_dir/popup.html" \
  "$source_dir/popup-bootstrap.js" \
  "$source_dir/popup.js" \
  "$source_dir/style.css" \
  "$source_dir/tab-renamer.js" \
  "$build_dir/"
cp -R "$source_dir/icons" "$build_dir/"
cp "$source_dir/manifest.firefox.json" "$build_dir/manifest.json"
rm -f "$package_path"
(cd "$build_dir" && zip -q -r "$package_path" . -x '*.DS_Store')

printf 'Firefox build ready: %s\n' "$build_dir"
printf 'Temporary install package: %s\n' "$package_path"
