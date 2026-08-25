#!/bin/bash
# ============================================================
# apply-ticket-redesign.sh
#
# Run this from the ROOT of your Angular project
# (same folder as package.json), with the extracted
# "ticket-module-redesign" folder also placed there.
#
# Usage:
#   chmod +x apply-ticket-redesign.sh
#   ./apply-ticket-redesign.sh
# ============================================================

set -e

SRC_DIR="ticket-module-redesign"
DEST_BASE="src/app/modules/Ticket/components"

echo "== Ticket Module Redesign — Apply Script =="

# --- 0. Sanity checks ---
if [ ! -f "package.json" ]; then
  echo "ERROR: package.json not found. Run this script from your Angular project root."
  exit 1
fi

if [ ! -d "$SRC_DIR" ]; then
  echo "ERROR: '$SRC_DIR' folder not found next to this script."
  echo "Make sure you extracted the zip here first."
  exit 1
fi

if [ ! -d "$DEST_BASE" ]; then
  echo "ERROR: '$DEST_BASE' does not exist in this project."
  echo "Check your folder structure and edit DEST_BASE in this script if needed."
  exit 1
fi

# --- 1. Backup existing sideNavbar and ticket-layout (just in case) ---
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="ticket-redesign-backup_$TIMESTAMP"
mkdir -p "$BACKUP_DIR"

if [ -d "$DEST_BASE/sideNavbar" ]; then
  cp -r "$DEST_BASE/sideNavbar" "$BACKUP_DIR/sideNavbar"
  echo "Backed up existing sideNavbar -> $BACKUP_DIR/sideNavbar"
fi

if [ -d "$DEST_BASE/ticket-layout" ]; then
  cp -r "$DEST_BASE/ticket-layout" "$BACKUP_DIR/ticket-layout"
  echo "Backed up existing ticket-layout -> $BACKUP_DIR/ticket-layout"
fi

# --- 2. Copy sideNavbar files (overwrite) ---
mkdir -p "$DEST_BASE/sideNavbar"
cp "$SRC_DIR/sideNavbar/"* "$DEST_BASE/sideNavbar/"
echo "Copied sideNavbar files."

# --- 3. Copy ticket-layout files (overwrite) ---
mkdir -p "$DEST_BASE/ticket-layout"
cp "$SRC_DIR/ticket-layout/"* "$DEST_BASE/ticket-layout/"
echo "Copied ticket-layout files."

# --- 4. Copy the 5 new dummy modules ---
for module in for-you recent starred spaces boards; do
  mkdir -p "$DEST_BASE/$module"
  cp "$SRC_DIR/dummy-modules/$module/"* "$DEST_BASE/$module/"
  echo "Copied module: $module"
done

echo ""
echo "== Done copying files. =="
echo "Backup of old files (if any existed) saved in: $BACKUP_DIR"
echo ""
echo "REMAINING MANUAL STEP:"
echo "Open src/app/app.routes.ts and:"
echo "  1) Add these imports:"
echo "     import { ForYouComponent } from './modules/Ticket/components/for-you/for-you.component';"
echo "     import { RecentComponent } from './modules/Ticket/components/recent/recent.component';"
echo "     import { StarredComponent } from './modules/Ticket/components/starred/starred.component';"
echo "     import { SpacesComponent } from './modules/Ticket/components/spaces/spaces.component';"
echo "     import { BoardsComponent } from './modules/Ticket/components/boards/boards.component';"
echo ""
echo "  2) Inside the 'ticket' route's children array, add:"
echo "     { path: 'for-you', component: ForYouComponent },"
echo "     { path: 'recent', component: RecentComponent },"
echo "     { path: 'starred', component: StarredComponent },"
echo "     { path: 'spaces', component: SpacesComponent },"
echo "     { path: 'boards', component: BoardsComponent },"
echo ""
echo "Then run: ng serve"
