#!/bin/zsh
# Discovery screenshot set for a review round: the walkthrough, every Explore
# scenario and every UI state at one viewport size, converted to JPEG.
# Usage: tools/night2-shots.sh <W> <H> <outRoot>
set -e
W=$1; H=$2; ROOT=$3
cd "$(dirname "$0")/.."
mkdir -p "$ROOT"
W=$W H=$H node tools/walkthrough.js "$ROOT/walk_${W}" > "$ROOT/walk_${W}.log" 2>&1
W=$W H=$H node tools/explore-test.js "$ROOT/explore_${W}" > "$ROOT/explore_${W}.log" 2>&1
STEPS='[
 ["s01_overview_t2","(()=>{const a=NF.appInstance;a.enterStage(0,{jump:true,instant:true});a.ctx.rig.set(a.POSE.overview);a.fastForward(2);})()"],
 ["s01_membrane_t12","(()=>{const a=NF.appInstance;a.fastForward(10);})()"],
 ["s04_rising_t3","(()=>{const a=NF.appInstance;a.enterStage(3,{jump:true,fromAfar:true,instant:true});a.fastForward(3);})()"],
 ["ui_math_open","(()=>{NF.appInstance.ui.toggleMath(true);})()"],
 ["ui_math_closed_settings","(()=>{NF.appInstance.ui.toggleMath(false);NF.appInstance.ui.openMenu(\"settings\");})()"],
 ["ui_help","(()=>{NF.appInstance.ui.closeMenus();NF.appInstance.ui.openMenu(\"help\");})()"],
 ["ui_explore_menu","(()=>{NF.appInstance.ui.closeMenus();NF.appInstance.ui.openMenu(\"explore\");})()"],
 ["ui_narr_collapsed","(()=>{NF.appInstance.ui.closeMenus();NF.appInstance.ui.setCollapsed(true);NF.appInstance.fastForward(1);})()"],
 ["ui_presenter_s06","(()=>{const a=NF.appInstance;a.ui.setCollapsed(false);a.enterStage(5,{jump:true,fromAfar:true,instant:true});a.fastForward(2);a.ui.togglePresenter(true);a.fastForward(1);})()"],
 ["ui_presenter_s09","(()=>{const a=NF.appInstance;a.enterStage(8,{jump:true,fromAfar:true,instant:true});a.fastForward(6);})()"],
 ["ui_presenter_off_s10_end","(()=>{const a=NF.appInstance;a.ui.togglePresenter(false);a.enterStage(9,{jump:true,fromAfar:true,instant:true});a.fastForward(30);})()"],
 ["ui_speed025_s05","(()=>{const a=NF.appInstance;a.enterStage(4,{jump:true,fromAfar:true,instant:true});a.setSpeed&&a.setSpeed(0.25);a.fastForward(3);})()"],
 ["ui_labels_off_s06","(()=>{const a=NF.appInstance;a.setSpeed&&a.setSpeed(1);NF.settings.labels=false;a.ui.setLabels(false);a.enterStage(5,{jump:true,fromAfar:true,instant:true});a.fastForward(3);})()"],
 ["ui_reduce_motion_s09","(()=>{const a=NF.appInstance;NF.settings.labels=true;a.ui.setLabels(true);NF.settings.reduceMotion=true;a.enterStage(8,{jump:true,fromAfar:true});a.fastForward(2);})()"],
 ["ui_paused_s03","(()=>{const a=NF.appInstance;NF.settings.reduceMotion=false;a.enterStage(2,{jump:true,fromAfar:true,instant:true});a.fastForward(6);a.setPlaying(false);})()"]
]'
W=$W H=$H STEPS="$STEPS" node tools/shoot.js "$ROOT/ui_${W}" shots > "$ROOT/ui_${W}.log" 2>&1
python3 - "$ROOT" "$W" <<'PY'
import sys, os, glob
from PIL import Image
root, W = sys.argv[1], sys.argv[2]
n = 0
for d in (f'walk_{W}', f'explore_{W}', f'ui_{W}'):
    for f in glob.glob(os.path.join(root, d, '*.png')):
        im = Image.open(f).convert('RGB')
        im.save(f[:-4] + '.jpg', quality=82, optimize=True)
        os.remove(f); n += 1
print('converted', n, 'frames at', W)
PY
