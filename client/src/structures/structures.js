import * as THREE from 'three';
import { state } from '../core/state.js';
import { setBlock } from '../world/instanced-blocks.js';
import { playTone } from '../audio/sound.js';
import { STRUCT_DEFS } from '../media/sprites/structure-sprites.js';
import { showInfo } from '../ui/library.js';

// ── STRUCTURES ────────────────────────────────────────
export function placeStructure(type, bx, by, bz) {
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
    // ── Greek temple builder ──
    // Temple dimensions: W=12, D=8, columns H=6, roof triangle H=4
    const W=12, D=8, CH=6;
    // God-specific accent block
    const godAccents = {
      temple_zeus:       'gold',
      temple_hermes:     'diamond',
      temple_apollo:     'gold',
      temple_athena:     'brick',
      temple_aphrodite:  'brick',
      temple_poseidon:   'diamond',
      temple_hephaestus: 'brick',
      temple_ares:       'brick',
      temple_artemis:    'leaves',
      temple_demeter:    'leaves',
      temple_dionysus:   'brick',
      temple_hades:      'stone',
    };
    const accent = godAccents[type] || 'gold';

    // ── Step platform (3 steps) ──
    for (let s=0; s<3; s++) {
      for (let x=-s-1; x<=W+s; x++)
        for (let z=-s-1; z<=D+s; z++)
          B(x, -s, z, 'stone');
    }

    // ── Floor ──
    for (let x=0; x<W; x++)
      for (let z=0; z<D; z++)
        B(x, 1, z, accent);

    // ── Columns (4 on each long side) ──
    const colPositions = [0, 3, 8, 11]; // x positions
    for (const cx of colPositions) {
      for (let h=2; h<=CH+1; h++) {
        B(cx, h, 0, 'stone');     // front row
        B(cx, h, D-1, 'stone');   // back row
      }
      // Column capitals (wider top)
      B(cx, CH+2, 0, 'stone'); B(cx, CH+2, D-1, 'stone');
    }
    // 2 columns at front entrance sides
    for (let h=2; h<=CH+1; h++) {
      B(0, h, 2, 'stone'); B(0, h, D-3, 'stone');
      B(W-1, h, 2, 'stone'); B(W-1, h, D-3, 'stone');
    }

    // ── Entablature (horizontal beam on top of columns) ──
    for (let x=0; x<W; x++) {
      B(x, CH+2, 0, 'stone');
      B(x, CH+2, D-1, 'stone');
      B(x, CH+2, 1, accent);
      B(x, CH+2, D-2, accent);
    }
    for (let z=0; z<D; z++) {
      B(0, CH+2, z, 'stone');
      B(W-1, CH+2, z, 'stone');
    }

    // ── Triangular pediment (front and back) ──
    const midX = Math.floor(W/2);
    for (let i=0; i<=midX; i++) {
      const roofY = CH + 3 + i;
      // Front pediment
      B(midX - i, roofY, 0, accent);
      B(midX + i, roofY, 0, accent);
      B(midX - i, roofY, D-1, accent);
      B(midX + i, roofY, D-1, accent);
    }
    // Fill pediment triangle (front and back)
    for (let h=0; h<=midX; h++) {
      for (let x=midX-h; x<=midX+h; x++) {
        B(x, CH+3+midX-h, 0, 'stone');
        B(x, CH+3+midX-h, D-1, 'stone');
      }
    }

    // ── Roof (sloped, using stepped blocks) ──
    for (let i=0; i<=midX; i++) {
      for (let z=0; z<D; z++) {
        B(midX - i, CH+3+midX-i, z, accent);
        if (i > 0) B(midX + i, CH+3+midX-i, z, accent);
      }
    }

    // ── Back wall ──
    for (let x=1; x<W-1; x++)
      for (let h=2; h<=CH+1; h++)
        B(x, h, D-1, 'stone');

    // ── Side walls (partial, with openings) ──
    for (let z=1; z<D-1; z++)
      for (let h=2; h<=CH+1; h++) {
        B(0, h, z, 'stone');
        B(W-1, h, z, 'stone');
      }

    // ── Front entrance (open doorway) ──
    for (let x=4; x<8; x++)
      for (let h=2; h<=CH; h++)
        B(x, h, 0, null); // clear entrance

    // ── Interior: altar at center back ──
    const altX = Math.floor(W/2), altZ = D-3;
    B(altX, 2, altZ, accent);
    B(altX, 3, altZ, accent);
    B(altX-1, 2, altZ, 'stone');
    B(altX+1, 2, altZ, 'stone');
    // Sacred fire/decoration on altar
    B(altX, 4, altZ, 'gold');

    // ── Interior columns (2 rows) ──
    for (const cz of [2, D-3]) {
      for (let h=2; h<=CH+1; h++) {
        B(3, h, cz, 'stone');
        B(W-4, h, cz, 'stone');
      }
    }
  }

  playTone(440,.3,'triangle');
  showInfo(`✅ ${STRUCT_DEFS.find(s=>s.id===type)?.n || type} הונח בהצלחה!`);
}
