#!/usr/bin/env bash
# Vezérfonal 2027 telepítése az aktuális felhasználónak (root jog nem kell).
set -e
SRC="$(cd "$(dirname "$0")" && pwd)"
DEST="$HOME/.local/share/vezerfonal2027"
BIN="$HOME/.local/bin"
APPS="$HOME/.local/share/applications"

if ! python3 -c "import tkinter" 2>/dev/null; then
  echo "Hiányzik a Tkinter. Telepítsd, majd futtasd újra ezt a szkriptet:"
  echo "  Debian/Ubuntu/Mint:  sudo apt install python3-tk"
  echo "  Fedora:              sudo dnf install python3-tkinter"
  echo "  Arch/Manjaro:        sudo pacman -S tk"
  exit 1
fi

mkdir -p "$DEST" "$BIN" "$APPS"
cp "$SRC/vezerfonal2027.py" "$SRC/vezerfonal_data.json" "$SRC/vezerfonal2027.png" "$DEST/"

cat > "$BIN/vezerfonal2027" <<SH
#!/usr/bin/env bash
exec python3 "$DEST/vezerfonal2027.py" "\$@"
SH
chmod +x "$BIN/vezerfonal2027"

cat > "$APPS/vezerfonal2027.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=Vezérfonal 2027
Comment=Bibliaolvasó naptár – reggeli és esti igék
Exec=python3 "$DEST/vezerfonal2027.py"
Icon=$DEST/vezerfonal2027.png
Terminal=false
Categories=Education;Utility;
StartupWMClass=Vezerfonal2027
DESKTOP
chmod +x "$APPS/vezerfonal2027.desktop"

if [ -d "$HOME/Asztal" ]; then cp "$APPS/vezerfonal2027.desktop" "$HOME/Asztal/"; fi
if [ -d "$HOME/Desktop" ]; then cp "$APPS/vezerfonal2027.desktop" "$HOME/Desktop/"; fi
command -v update-desktop-database >/dev/null && update-desktop-database "$APPS" 2>/dev/null || true

echo "Kész! A 'Vezérfonal 2027' megtalálható az alkalmazások menüjében."
