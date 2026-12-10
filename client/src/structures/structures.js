import { state } from '../core/state.js';
import { setBlock } from '../world/instanced-blocks.js';
import { playTone } from '../audio/sound.js';
import { STRUCT_DEFS } from '../media/sprites/structure-sprites.js';
import { showInfo } from '../ui/info.js';
import { isBlueprint, placeBlueprintAt } from './blueprints.js';

// ── STRUCTURES ────────────────────────────────────────
/** Each god's temple keeps the shared temple blueprint; only its accent block differs. */
const TEMPLE_ACCENTS = {
  temple_zeus: 'gold', temple_hermes: 'diamond', temple_apollo: 'gold', temple_athena: 'bronze',
  temple_aphrodite: 'bougainvillea', temple_poseidon: 'diamond', temple_hephaestus: 'bronze',
  temple_ares: 'brick', temple_artemis: 'leaves', temple_demeter: 'leaves',
  temple_dionysus: 'brick', temple_hades: 'stone',
};

/** `rot` (0–3) turns blueprint buildings so their front faces the player. */
export function placeStructure(type, bx, by, bz, rot = 0) {
  const B = (dx,dy,dz,id) => {
    const wx=bx+dx, wy=by+dy, wz=bz+dz;
    if(wx>=0&&wz>=0&&wx<state.worldSZ&&wz<state.worldSZ) setBlock(wx,wy,wz,id);
  };

  if (type==='house') {
    for(let x=0;x<6;x++) for(let z=0;z<6;z++) B(x,0,z,'wood');
    for(let h=1;h<=3;h++) {
      for(let x=0;x<6;x++){B(x,h,0,'brick');B(x,h,5,'brick');}
      for(let z=1;z<5;z++){B(0,h,z,'brick');B(5,h,z,'brick');}
    }
    B(2,1,0,null);B(3,1,0,null);B(2,2,0,null);B(3,2,0,null); // door
    B(1,2,0,'glass');B(4,2,0,'glass');B(1,2,5,'glass');B(4,2,5,'glass'); // windows
    for(let x=0;x<6;x++) for(let z=0;z<6;z++) B(x,4,z,'wood');
    for(let i=1;i<=2;i++) for(let z=0;z<6;z++){B(i,4+i,z,'brick');B(5-i,4+i,z,'brick');}
    B(2,4,0,null);B(3,4,0,null); // roof window
  }
  else if (type==='castle') {
    const S=12,H=8;
    for(let h=0;h<H;h++){
      for(let x=0;x<S;x++){B(x,h,0,'stone');B(x,h,S-1,'stone');}
      for(let z=1;z<S-1;z++){B(0,h,z,'stone');B(S-1,h,z,'stone');}
    }
    [[0,0],[0,S-2],[S-2,0],[S-2,S-2]].forEach(([tx,tz])=>{
      for(let h=0;h<H+2;h++) for(let dx=0;dx<2;dx++) for(let dz=0;dz<2;dz++) B(tx+dx,h,tz+dz,'stone');
    });
    for(let x=0;x<S;x+=2){B(x,H,0,'stone');B(x,H,S-1,'stone');}
    for(let z=0;z<S;z+=2){B(0,H,z,'stone');B(S-1,H,z,'stone');}
    for(let x=1;x<S-1;x++) for(let z=1;z<S-1;z++) B(x,0,z,'stone');
    B(5,0,0,null);B(6,0,0,null);B(5,1,0,null);B(6,1,0,null);B(5,2,0,null);B(6,2,0,null);
    B(5,0,S-1,null);B(6,0,S-1,null);B(5,1,S-1,null);B(6,1,S-1,null);
    for(let x=2;x<S-2;x++) for(let z=2;z<S-2;z++) B(x,1,z,'glass'); // stained glass floor
  }
  else if (type==='palace') {
    const W=16,D=12,H=5;
    for(let x=0;x<W;x++) for(let z=0;z<D;z++) B(x,0,z,'gold');
    for(let h=1;h<=H;h++){
      for(let x=0;x<W;x++){B(x,h,0,'brick');B(x,h,D-1,'brick');}
      for(let z=1;z<D-1;z++){B(0,h,z,'brick');B(W-1,h,z,'brick');}
    }
    for(let x=0;x<W;x++) for(let z=0;z<D;z++) B(x,H+1,z,'brick');
    [0,3,6,9,12].forEach(tx=>{for(let h=H+2;h<=H+4;h++) for(let dx=0;dx<2;dx++) for(let dz=0;dz<D;dz+=D-1) B(tx+dx,h,dz,'brick');});
    for(let x=2;x<W-2;x+=4){B(x,2,0,'glass');B(x+1,2,0,'glass');B(x,2,D-1,'glass');B(x+1,2,D-1,'glass');}
    B(7,1,0,null);B(8,1,0,null);B(7,2,0,null);B(8,2,0,null);B(7,3,0,null);B(8,3,0,null);
  }
  else if (type==='mountain') {
    const R=10,H=12;
    for(let dx=-R;dx<=R;dx++) for(let dz=-R;dz<=R;dz++){
      const d=Math.sqrt(dx*dx+dz*dz), h=Math.max(0,Math.round(H*(1-d/R)));
      for(let dy=0;dy<h;dy++) B(dx+R,dy,dz+R,dy===h-1?(h>8?'snow':h>4?'stone':'grass'):'stone');
    }
  }
  else if (type==='hill') {
    const R=8,H=6;
    for(let dx=-R;dx<=R;dx++) for(let dz=-R;dz<=R;dz++){
      const d=Math.sqrt(dx*dx+dz*dz), h=Math.max(0,Math.round(H*Math.cos(d/R*Math.PI/2)));
      for(let dy=0;dy<h;dy++) B(dx+R,dy,dz+R,dy===h-1?'grass':'dirt');
    }
  }
  else if (type==='lake') {
    const R=9;
    for(let dx=-R;dx<=R;dx++) for(let dz=-R;dz<=R;dz++){
      if(dx*dx+dz*dz<=R*R){ B(dx+R,0,dz+R,'water'); B(dx+R,-1,dz+R,'stone'); B(dx+R,-2,dz+R,'stone'); }
    }
  }
  else if (type==='pool') {
    for(let x=0;x<=7;x++) for(let z=0;z<=7;z++) B(x,0,z,'brick');
    for(let h=1;h<=2;h++){
      for(let x=0;x<=7;x++){B(x,h,0,'brick');B(x,h,7,'brick');}
      for(let z=1;z<7;z++){B(0,h,z,'brick');B(7,h,z,'brick');}
    }
    for(let x=1;x<7;x++) for(let z=1;z<7;z++){B(x,1,z,'water');B(x,0,z,'water');}
  }
  else if (type==='igloo') {
    const R=4;
    for(let dx=-R;dx<=R;dx++) for(let dz=-R;dz<=R;dz++){
      const d=Math.sqrt(dx*dx+dz*dz);
      if(d<=R){ B(dx+R,0,dz+R,'snow'); }
      const h=Math.max(0,Math.round(R*Math.cos(d/R*Math.PI/2)));
      if(h>0&&(Math.abs(dx)===Math.round(d)||Math.abs(dz)===Math.round(d)||d>=R-0.5))
        for(let dy=1;dy<=h;dy++) B(dx+R,dy,dz+R,'snow');
    }
    B(R,1,0,null);B(R,2,0,null); // entrance
  }
  else if (type==='pyramid') {
    const size=10;
    for(let i=0;i<size;i++){
      for(let x=i;x<size*2+1-i;x++) for(let z=i;z<size*2+1-i;z++) B(x,i,z,'sand');
    }
  }
  else if (type.startsWith('temple_')) {
    placeBlueprintAt('temple', bx, by, bz, { rot, swap: { A: TEMPLE_ACCENTS[type] || 'gold' } });
  }
  else if (isBlueprint(type)) {
    placeBlueprintAt(type, bx, by, bz, { rot });
  }

  playTone(440,.3,'triangle');
  showInfo(`✅ ${STRUCT_DEFS.find(s=>s.id===type)?.n || type} הונח בהצלחה!`);
}
