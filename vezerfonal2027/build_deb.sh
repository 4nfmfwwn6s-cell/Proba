#!/usr/bin/env bash
# .deb telepítőcsomag készítése: ./build_deb.sh  ->  dist/vezerfonal2027_<verzió>_all.deb
set -e
VERSION="1.0.0"
PKG="vezerfonal2027"
SRC="$(cd "$(dirname "$0")" && pwd)"
BUILD="$(mktemp -d)"
ROOT="$BUILD/${PKG}_${VERSION}_all"
trap 'rm -rf "$BUILD"' EXIT

install -d "$ROOT/DEBIAN" "$ROOT/usr/bin" "$ROOT/usr/share/$PKG" \
           "$ROOT/usr/share/applications" "$ROOT/usr/share/icons/hicolor/256x256/apps" \
           "$ROOT/usr/share/doc/$PKG"

install -m 755 "$SRC/vezerfonal2027.py"     "$ROOT/usr/share/$PKG/vezerfonal2027.py"
install -m 644 "$SRC/vezerfonal_data.json"  "$ROOT/usr/share/$PKG/vezerfonal_data.json"
install -m 644 "$SRC/vezerfonal2027.png"    "$ROOT/usr/share/$PKG/vezerfonal2027.png"
install -m 644 "$SRC/vezerfonal2027.png"    "$ROOT/usr/share/icons/hicolor/256x256/apps/$PKG.png"
install -m 644 "$SRC/README.md"             "$ROOT/usr/share/doc/$PKG/README.md"

cat > "$ROOT/usr/bin/$PKG" <<'SH'
#!/bin/sh
exec python3 /usr/share/vezerfonal2027/vezerfonal2027.py "$@"
SH
chmod 755 "$ROOT/usr/bin/$PKG"

cat > "$ROOT/usr/share/applications/$PKG.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=Vezérfonal 2027
Comment=Bibliaolvasó naptár – reggeli és esti igék
Exec=vezerfonal2027
Icon=vezerfonal2027
Terminal=false
Categories=Education;Utility;
StartupWMClass=Vezerfonal2027
DESKTOP
chmod 644 "$ROOT/usr/share/applications/$PKG.desktop"

SIZE=$(du -sk "$ROOT/usr" | cut -f1)
cat > "$ROOT/DEBIAN/control" <<CONTROL
Package: $PKG
Version: $VERSION
Section: education
Priority: optional
Architecture: all
Depends: python3 (>= 3.7), python3-tk
Installed-Size: $SIZE
Maintainer: Vezérfonal 2027 <noreply@localhost>
Description: Vezérfonal 2027 bibliaolvasó naptár
 Asztali naptár a Vezérfonal 2027 igéivel: naponta reggeli és esti ige,
 vasárnap imaóra és bibliaóra aranymondással, ünnepnapok jelölése.
 Indításkor a mai napot mutatja.
CONTROL

cat > "$ROOT/DEBIAN/postinst" <<'POST'
#!/bin/sh
set -e
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database -q /usr/share/applications || true
command -v gtk-update-icon-cache >/dev/null 2>&1 && gtk-update-icon-cache -q -t /usr/share/icons/hicolor || true
exit 0
POST
cp "$ROOT/DEBIAN/postinst" "$ROOT/DEBIAN/postrm"
chmod 755 "$ROOT/DEBIAN/postinst" "$ROOT/DEBIAN/postrm"

mkdir -p "$SRC/dist"
dpkg-deb --root-owner-group --build "$ROOT" "$SRC/dist/${PKG}_${VERSION}_all.deb"
echo "Elkészült: $SRC/dist/${PKG}_${VERSION}_all.deb"
