import React, { useState, useRef, useCallback, useEffect } from "react";

// ─────────────────────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────────────────────
const NODES = [
  { id:0,  name:"Trung tâm Điều phối", area:"Khu vực A", type:"depot",   lat:10.9574,lng:106.8677,tw:"07:30",special:"Khởi tạo hệ thống",     cod:false,pkg:0  },
  { id:1,  name:"Nút Dữ liệu 01",      area:"Khu vực A", type:"deliver", lat:10.9581,lng:106.8425,tw:"08:00",special:"Mật độ cao",             cod:false,pkg:4  },
  { id:2,  name:"Nút Dữ liệu 02",      area:"Khu vực A", type:"deliver", lat:10.9621,lng:106.8434,tw:"08:20",special:"Ưu tiên trung bình",      cod:false,pkg:2  },
  { id:3,  name:"Điểm Thu thập 01",    area:"Khu vực A", type:"pickup",  lat:10.9234,lng:106.8756,tw:"09:00",special:"Khối lượng lớn",         cod:false,pkg:20 },
  { id:4,  name:"Nút Dữ liệu 03",      area:"Khu vực A", type:"deliver", lat:10.9012,lng:106.8923,tw:"09:30",special:"⚠ Độ trễ cao",           cod:false,pkg:3  },
  { id:5,  name:"Nút Dữ liệu 04",      area:"Khu vực A", type:"deliver", lat:10.8834,lng:106.9123,tw:"10:00",special:"Yêu cầu xác thực",       cod:true, pkg:6  },
  { id:6,  name:"Điểm Thu thập 02",    area:"Khu vực B", type:"pickup",  lat:10.7823,lng:106.9456,tw:"10:45",special:"Kiểm tra tính toàn vẹn",  cod:false,pkg:12 },
  { id:7,  name:"Nút Dữ liệu 05",      area:"Khu vực B", type:"deliver", lat:10.7912,lng:106.9234,tw:"11:15",special:"Băng thông hẹp",         cod:false,pkg:1  },
  { id:8,  name:"Nút Dữ liệu 06",      area:"Khu vực B", type:"deliver", lat:10.8012,lng:106.9312,tw:"11:45",special:"⏰ Khung giờ giới hạn",   cod:false,pkg:2  },
  { id:9,  name:"Nghỉ bảo trì",        area:"Hệ thống",  type:"break",   lat:10.8234,lng:106.9456,tw:"12:00",special:"Tối ưu hóa tài nguyên",   cod:false,pkg:0},
  { id:10, name:"Nút Dữ liệu 07",      area:"Khu vực C", type:"deliver", lat:10.7234,lng:106.9834,tw:"13:15",special:"Xử lý song song",        cod:false,pkg:5  },
  { id:11, name:"Điểm Thu thập 03",    area:"Khu vực C", type:"pickup",  lat:10.7012,lng:106.9923,tw:"14:00",special:"Dữ liệu nhạy cảm",       cod:false,pkg:8 },
  { id:12, name:"Nút Dữ liệu 08",      area:"Khu vực C", type:"deliver", lat:10.7156,lng:106.9756,tw:"14:45",special:"Kết nối yếu",            cod:false,pkg:3  },
  { id:13, name:"Nút Dữ liệu 09",      area:"Khu vực C", type:"deliver", lat:10.7345,lng:106.9678,tw:"15:15",special:"Xử lý phản hồi",         cod:false,pkg:2  },
  { id:14, name:"Điểm Thu thập 04",    area:"Khu vực B", type:"pickup",  lat:10.7623,lng:106.9512,tw:"16:00",special:"Dữ liệu thời gian thực",  cod:false,pkg:15 },
  { id:15, name:"Nút Dữ liệu 10",      area:"Khu vực B", type:"deliver", lat:10.7456,lng:107.0234,tw:"16:30",special:"⚠ Truy cập hạn chế",      cod:false,pkg:1  },
  { id:16, name:"Nút Dữ liệu 11",      area:"Khu vực D", type:"deliver", lat:10.9123,lng:107.1234,tw:"17:15",special:"🔥 Ưu tiên tối cao",      cod:false,pkg:2  },
  { id:17, name:"Điểm Thu thập 05",    area:"Khu vực E", type:"pickup",  lat:10.9734,lng:107.0456,tw:"18:00",special:"Phân tích mẫu",           cod:false,pkg:18 },
  { id:18, name:"Nút Dữ liệu 12",      area:"Khu vực E", type:"deliver", lat:10.9823,lng:107.0234,tw:"18:30",special:"Đồng bộ hóa",             cod:false,pkg:7  },
  { id:19, name:"Nút Dữ liệu 13",      area:"Khu vực A", type:"deliver", lat:10.9512,lng:106.8523,tw:"19:15",special:"Điểm cuối chu kỳ",        cod:false,pkg:3  },
  { id:20, name:"Trung tâm Điều phối", area:"Khu vực A", type:"depot",   lat:10.9574,lng:106.8677,tw:"19:45",special:"Tổng hợp & Lưu trữ",      cod:false,pkg:0  },
];

// ─── GEO ───
const toRad = (d: number) => d * Math.PI / 180;
function haversine(a: {lat: number, lng: number}, b: {lat: number, lng: number}) {
  const R = 6371, dLat = toRad(b.lat-a.lat), dLng = toRad(b.lng-a.lng);
  const h = Math.sin(dLat/2)**2 + Math.cos(toRad(a.lat))*Math.cos(toRad(b.lat))*Math.sin(dLng/2)**2;
  return R * 2 * Math.asin(Math.sqrt(h));
}
const buildMat = (nodes: any[]) => nodes.map(a => nodes.map(b => haversine(a,b)));

const PAD = 44;
function geo2cv(lat: number, lng: number, nodes: any[], W: number, H: number) {
  const lats=nodes.map(s=>s.lat), lngs=nodes.map(s=>s.lng);
  const minLat=Math.min(...lats), maxLat=Math.max(...lats);
  const minLng=Math.min(...lngs), maxLng=Math.max(...lngs);
  return {
    x: PAD + ((lng-minLng)/(maxLng-minLng+.0001))*(W-PAD*2),
    y: H-PAD - ((lat-minLat)/(maxLat-minLat+.0001))*(H-PAD*2),
  };
}

// ─── CONVEX HULL (Graham scan) for area polygons ───
function convexHull(pts: {x: number, y: number}[]) {
  if (pts.length < 3) return pts;
  const sorted = [...pts].sort((a,b)=>a.x-b.x||a.y-b.y);
  const cross = (O: any, A: any, B: any) => (A.x-O.x)*(B.y-O.y)-(A.y-O.y)*(B.x-O.x);
  const lower: any[] = [], upper: any[] = [];
  for (const p of sorted) { while (lower.length>=2&&cross(lower[lower.length-2],lower[lower.length-1],p)<=0) lower.pop(); lower.push(p); }
  for (const p of [...sorted].reverse()) { while (upper.length>=2&&cross(upper[upper.length-2],upper[upper.length-1],p)<=0) upper.pop(); upper.push(p); }
  upper.pop(); lower.pop();
  return [...lower,...upper];
}

// ─── TIME UTILS ───
function twToMins(tw: string) {
  const [h,m] = tw.split(":").map(Number);
  return h*60 + m;
}
const DAY_START = twToMins("07:30"), DAY_END = twToMins("19:45");

// ─── ALGORITHMS ───
function totalDist(route: number[], mat: number[][]) {
  let d=0; for (let i=0;i<route.length-1;i++) d+=mat[route[i]][route[i+1]]; return d;
}
function nearestNeighbor(mat: number[][], n: number) {
  const vis=new Array(n).fill(false), route=[0]; vis[0]=true;
  for (let s=1;s<n-1;s++) {
    const last=route[route.length-1]; let best=-1,bestD=Infinity;
    for (let j=1;j<n-1;j++) if (!vis[j]&&NODES[j].type!=="depot") { const d=mat[last][j]; if(d<bestD){bestD=d;best=j;} }
    if (best===-1) break; route.push(best); vis[best]=true;
  }
  route.push(n-1); return route;
}
function twoOptPass(route: number[], mat: number[][]) {
  let best=[...route],bestD=totalDist(best,mat),improved=false; const n=route.length;
  for (let i=1;i<n-2;i++) for (let j=i+1;j<n-1;j++) {
    const c=[...route.slice(0,i),...route.slice(i,j+1).reverse(),...route.slice(j+1)];
    const d=totalDist(c,mat); if(d<bestD-.001){bestD=d;best=c;improved=true;}
  }
  return {route:best,dist:bestD,improved};
}
function orOptPass(route: number[], mat: number[][]) {
  let best=[...route],bestD=totalDist(best,mat),improved=false; const n=route.length;
  for (let i=1;i<n-1;i++) for (let j=1;j<n-1;j++) {
    if(i===j)continue; const r=[...route]; const[node]=r.splice(i,1);
    r.splice(j<i?j:j-1,0,node); const d=totalDist(r,mat);
    if(d<bestD-.001){bestD=d;best=r;improved=true;}
  }
  return {route:best,dist:bestD,improved};
}

// ─── QUANTUM CANVAS ───
const NP=48;
function initP(W: number, H: number){return Array.from({length:NP},(_,i)=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.32,vy:(Math.random()-.5)*.32,r:.6+Math.random()*1.4,alpha:.1+Math.random()*.38,phase:Math.random()*Math.PI*2,speed:.01+Math.random()*.02,hue:[185,265,155,215][i%4]}));}
function useQCanvas(W: number, H: number, running: boolean, phaseKey: string){
  const ref=useRef<HTMLCanvasElement>(null),pRef=useRef(initP(W,H)),rafRef=useRef<number>(0),tRef=useRef(0);
  useEffect(()=>{
    const c=ref.current; if(!c)return; const ctx=c.getContext("2d"); if(!ctx)return;
    const accelMap: Record<string, number>={idle:.18,baseline:.75,twoopt:1.6,oropt:2.3};
    const frame=()=>{
      tRef.current+=.016; const t=tRef.current,ac=accelMap[phaseKey]??1;
      ctx.clearRect(0,0,W,H);
      const bg=ctx.createRadialGradient(W/2,H/2,0,W/2,H/2,W*.68);
      bg.addColorStop(0,"rgba(0,140,255,.018)");bg.addColorStop(1,"rgba(0,0,0,0)");
      ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
      const pts=pRef.current;
      for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
        const dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y,d2=dx*dx+dy*dy;
        if(d2<62*62){const fl=running?.38+.62*Math.sin(t*7+i*.4+j*.9):.32;
          ctx.beginPath();ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y);
          ctx.strokeStyle=`hsla(${pts[i].hue},80%,62%,${(1-Math.sqrt(d2)/62)*.09*fl*Math.min(ac,2.1)})`;
          ctx.lineWidth=.38;ctx.stroke();}
      }
      for(const p of pts){
        p.phase+=p.speed*ac;p.x+=p.vx*ac;p.y+=p.vy*ac;
        if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;
        const pulse=.5+.5*Math.sin(p.phase),al=p.alpha*pulse*(running?1:.38);
        const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*6);
        g.addColorStop(0,`hsla(${p.hue},88%,62%,${al})`);g.addColorStop(1,`hsla(${p.hue},88%,62%,0)`);
        ctx.beginPath();ctx.arc(p.x,p.y,p.r*6,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
        ctx.beginPath();ctx.arc(p.x,p.y,p.r*pulse,0,Math.PI*2);
        ctx.fillStyle=`hsla(${p.hue},95%,80%,${Math.min(1,al*2.6)})`;ctx.fill();
      }
      if(running)for(let ring=0;ring<3;ring++){
        const rr=42+ring*36+9*Math.sin(t*1.3+ring*1.1);
        ctx.beginPath();ctx.arc(W/2,H/2,rr,0,Math.PI*2);
        ctx.strokeStyle=`hsla(${[185,265,155][ring]},72%,58%,${.038+.022*Math.sin(t*2.2+ring)})`;
        ctx.lineWidth=1;ctx.stroke();
      }
      rafRef.current=requestAnimationFrame(frame);
    };
    rafRef.current=requestAnimationFrame(frame);
    return()=>cancelAnimationFrame(rafRef.current);
  },[W,H,running,phaseKey]);
  return ref;
}

// ─── CONSTANTS ───
const W=560,H=460;
const TYPE_COLOR: Record<string, string>={depot:"#ef4444",deliver:"#38bdf8",pickup:"#f59e0b",break:"#4b5563"};
const TYPE_LABEL: Record<string, string>={depot:"GỐC",deliver:"NÚT",pickup:"THU",break:"BẢO TRÌ"};
const AREA_COLOR: Record<string, string>={"Khu vực A":"#38bdf8","Khu vực B":"#a78bfa","Khu vực C":"#34d399","Khu vực D":"#f97316","Khu vực E":"#fbbf24","Hệ thống":"#4b5563"};
const PHASE_COLOR: Record<string, string>={idle:"#1e3a5f",baseline:"#f59e0b",twoopt:"#38bdf8",oropt:"#34d399"};
const PHASE_LABEL: Record<string, string>={idle:"CHỜ",baseline:"Thuật toán Nearest Neighbor",twoopt:"Tìm kiếm cục bộ 2-Opt",oropt:"Tinh chỉnh Or-Opt"};
const KMH=40;
const kmToMin=(km: number)=>Math.round(km/KMH*60);
const fuelCost=(km: number)=>Math.round(km*.09*23000);

export default function OmniVisualizer() {
  const mat = useRef(buildMat(NODES)).current;

  const [phase,setPhase]         = useState("idle");
  const [running,setRunning]     = useState(false);
  const [route,setRoute]         = useState(NODES.map((_,i)=>i));
  const [baseKm,setBaseKm]       = useState<number | null>(null);
  const [curKm,setCurKm]         = useState<number | null>(null);
  const [iter,setIter]           = useState(0);
  const [history,setHistory]     = useState<any[]>([]);
  const [log,setLog]             = useState<any[]>([]);
  const [pulseIdx,setPulseIdx]   = useState(new Set());
  const [entangled,setEntangled] = useState<any[]>([]);
  const [selected,setSelected]   = useState<number | null>(null);   // clicked node index
  const [hoveredSeg, setHoveredSeg] = useState<number | null>(null);
  const [convergenceStats, setConvergenceStats] = useState<Record<string, { time: number, iters: number }>>({});
  const [showLabels,setShowLabels]   = useState(true);
  const [showClusters,setShowClusters] = useState(true);
  const [showTimeline,setShowTimeline] = useState(true);
  const [showCode, setShowCode] = useState(false);
  const [timePtr,setTimePtr]     = useState<number | null>(null);   // animated clock pointer
  const stopRef = useRef(false);
  const timeRef = useRef<any>(null);

  // Zoom & Pan state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const newZoom = Math.min(Math.max(zoom * delta, 0.5), 10);
    
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      
      const dx = (mx - pan.x) * (1 - delta);
      const dy = (my - pan.y) * (1 - delta);
      
      setZoom(newZoom);
      setPan(p => ({ x: p.x + dx, y: p.y + dy }));
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      setIsPanning(true);
      setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - startPan.x, y: e.clientY - startPan.y });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const qRef = useQCanvas(W,H,running,phase);

  const addLog=(msg: string,c="#334155")=>setLog(l=>[...l.slice(-20),{msg,c}]);
  const sleep=(ms: number)=>new Promise(r=>setTimeout(r,ms));

  const origKm = totalDist(NODES.map((_,i)=>i), mat);

  // precompute canvas pts
  const pts = NODES.map(s=>({...s,...geo2cv(s.lat,s.lng,NODES,W,H)}));

  // area clusters (convex hull per area, dilated by 14px)
  const areaClusters = Object.entries(AREA_COLOR).map(([area,color])=>{
    const apts = pts.filter(p=>p.area===area&&p.id!==20);
    if (apts.length<2) return {area,color,path:null,cx:apts[0]?.x,cy:apts[0]?.y};
    const hull = convexHull(apts.map(p=>({x:p.x,y:p.y})));
    // dilate each hull point outward from centroid by 18px
    const cx=hull.reduce((s,p)=>s+p.x,0)/hull.length;
    const cy=hull.reduce((s,p)=>s+p.y,0)/hull.length;
    const dilated=hull.map(p=>{
      const dx=p.x-cx,dy=p.y-cy,d=Math.hypot(dx,dy)||1;
      return {x:p.x+dx/d*18,y:p.y+dy/d*18};
    });
    const path=dilated.map((p,i)=>`${i===0?"M":"L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")+" Z";
    return {area,color,path,cx,cy};
  });

  const makePath=(r: number[])=>r.map((i,idx)=>`${idx===0?"M":"L"} ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`).join(" ");
  const curPath=makePath(route);
  const origPath=makePath(NODES.map((_,i)=>i));

  // segment midpoints + distances for labels
  const segLabels = route.slice(0,-1).map((idx,i)=>{
    const a=pts[idx],b=pts[route[i+1]];
    const km=mat[idx][route[i+1]];
    const mn=kmToMin(km);
    const mx=(a.x+b.x)/2, my=(a.y+b.y)/2;
    const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
    return {a,b,mx,my,km,mn,angle,len:Math.hypot(b.x-a.x,b.y-a.y)};
  });

  // timeline: assign estimated arrival per stop in optimized order
  const timeline = (() => {
    let t = DAY_START;
    return route.map((idx,pos)=>{
      const stop = NODES[idx];
      if (pos>0) {
        const prevIdx=route[pos-1];
        const travelMin=kmToMin(mat[prevIdx][idx]);
        t += travelMin + (stop.type==="break"?45:stop.type==="pickup"?12:6);
      }
      const tw=twToMins(stop.tw);
      const onTime=Math.abs(t-tw)<=20;
      return {idx,pos,arrMin:t,sched:tw,onTime,late:t>tw+20};
    });
  })();

  const reset=()=>{
    stopRef.current=true;
    if(timeRef.current)clearInterval(timeRef.current);
    setPhase("idle");setRunning(false);
    setRoute(NODES.map((_,i)=>i));setBaseKm(null);setCurKm(null);
    setIter(0);setHistory([]);setLog([]);setConvergenceStats({});
    setPulseIdx(new Set());setEntangled([]);setSelected(null);setTimePtr(null);
    setZoom(1); setPan({ x: 0, y: 0 });
  };

  const run=useCallback(async()=>{
    stopRef.current=false;
    setRunning(true);setHistory([]);setLog([]);setIter(0);setSelected(null);
    setConvergenceStats({});
    const n=NODES.length;

    const startBaseline = performance.now();
    setPhase("baseline");
    addLog("▶ Thuật toán Nearest Neighbor trên GPS thực...","#f59e0b");
    await sleep(300);
    const nnR=nearestNeighbor(mat,n),nnKm=totalDist(nnR,mat);
    setRoute(nnR);setBaseKm(nnKm);setCurKm(nnKm);
    setHistory([{iter:0,km:nnKm,phase:"baseline"}]);
    setPulseIdx(new Set(nnR));
    addLog(`  Cơ sở: ${nnKm.toFixed(1)} km  (gốc: ${origKm.toFixed(1)} km)`,"#f59e0b");
    setConvergenceStats(prev => ({ ...prev, baseline: { time: performance.now() - startBaseline, iters: 1 } }));
    await sleep(600); if(stopRef.current){setRunning(false);return;}

    const startTwoOpt = performance.now();
    setPhase("twoopt");
    addLog("▶ 2-Opt — hoán đổi đoạn đường...","#38bdf8");
    let cur={route:nnR,dist:nnKm},it=0;
    let twoOptIters = 0;
    for(let pass=0;pass<40;pass++){
      if(stopRef.current)break;
      const a=cur.route[1+(pass%Math.max(cur.route.length-2,1))];
      const b=cur.route[1+((pass+2)%Math.max(cur.route.length-2,1))];
      setEntangled([[a,b]]);setPulseIdx(new Set([a,b]));
      const res=twoOptPass(cur.route,mat);
      it++;
      twoOptIters++;
      setIter(it);setRoute(res.route);setCurKm(res.dist);
      setHistory(h=>[...h,{iter:it,km:res.dist,phase:"twoopt"}]);
      cur=res; if(!res.improved){addLog(`  2-Opt hội tụ @ iter ${it}: ${res.dist.toFixed(1)} km`,"#38bdf8");break;}
      await sleep(75);
    }
    setConvergenceStats(prev => ({ ...prev, twoopt: { time: performance.now() - startTwoOpt, iters: twoOptIters } }));
    setEntangled([]); if(stopRef.current){setRunning(false);return;}

    const startOrOpt = performance.now();
    setPhase("oropt");
    addLog("▶ Or-Opt — tinh chỉnh từng điểm...","#34d399");
    let orOptIters = 0;
    for(let pass=0;pass<25;pass++){
      if(stopRef.current)break;
      const a=cur.route[1+(pass%Math.max(cur.route.length-2,1))];
      setEntangled([[0,a]]);setPulseIdx(new Set([0,a]));
      const res=orOptPass(cur.route,mat);
      it++;
      orOptIters++;
      setIter(it);setRoute(res.route);setCurKm(res.dist);
      setHistory(h=>[...h,{iter:it,km:res.dist,phase:"oropt"}]);
      cur=res; if(!res.improved){addLog(`  Or-Opt hội tụ @ iter ${it}: ${res.dist.toFixed(1)} km`,"#34d399");break;}
      await sleep(55);
    }
    setConvergenceStats(prev => ({ ...prev, oropt: { time: performance.now() - startOrOpt, iters: orOptIters } }));
    setEntangled([]);setPulseIdx(new Set());

    const saved=(origKm-cur.dist).toFixed(1);
    addLog(`✓ Tiết kiệm: ${saved} pts  ·  ~${kmToMin(+saved)} units  ·  ${(fuelCost(+saved)/1000).toFixed(0)}k units`,"#34d399");

    // animate timeline pointer
    setTimePtr(DAY_START);
    let tCur=DAY_START;
    timeRef.current=setInterval(()=>{
      tCur+=3; setTimePtr(tCur);
      if(tCur>=DAY_END){clearInterval(timeRef.current);setTimePtr(null);}
    },40);

    setPhase("idle");setRunning(false);
  },[mat,origKm]);

  const improvement=baseKm&&curKm?((origKm-curKm)/origKm*100).toFixed(1):null;
  const savedKm=curKm?(origKm-curKm).toFixed(1):null;
  const activeColor=phase==="idle"?"#38bdf8":PHASE_COLOR[phase];

  // convergence chart
  const cW=320,cH=64;
  const maxKm=history.length?Math.max(...history.map(h=>h.km)):1;
  const minKm=history.length?Math.min(...history.map(h=>h.km)):0;
  const chartPath=history.length>1
    ?history.map((h,i)=>{const x=(i/(history.length-1))*(cW-18)+9;const y=cH-6-((h.km-minKm)/(maxKm-minKm+.001))*(cH-14);return `${i===0?"M":"L"} ${x} ${y}`;}).join(" ")
    :"";

  // selected stop info
  const selStop = selected!=null ? NODES[selected] : null;
  const selTL   = selStop ? timeline.find(t=>t.idx===selected) : null;

  return (
    <div style={{minHeight:"calc(100vh - 80px)",background:"radial-gradient(ellipse at 20% 10%,#040d1e 0%,#010407 80%)",fontFamily:"'JetBrains Mono','Fira Code',monospace",color:"#e2e8f0",display:"flex",flexDirection:"column",alignItems:"center",padding:"16px 10px",gap:12, borderRadius: "2.5rem", overflow: "hidden"}}>
      <style>{`
        @keyframes qpulse  {0%{r:6;opacity:.85}100%{r:24;opacity:0}}
        @keyframes qdepot  {0%{r:10;opacity:.9}100%{r:30;opacity:0}}
        @keyframes entangle{0%,100%{stroke-opacity:.08;stroke-dashoffset:0}50%{stroke-opacity:.85;stroke-dashoffset:16}}
        @keyframes shimmer {0%{background-position:0% 50%}100%{background-position:200% 50%}}
        @keyframes fadein  {from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
        @keyframes tlpulse {0%,100%{opacity:.5}50%{opacity:1}}
        .logline{animation:fadein .18s ease}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-track{background:#010407}::-webkit-scrollbar-thumb{background:#1e3a5f}
      `}</style>

      {/* HEADER */}
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:7.5,letterSpacing:4,color:"#0f2545",marginBottom:2}}>HỆ THỐNG TỐI ƯU  ·  PHÂN TÍCH THUẬT TOÁN  ·  TỐI ƯU LỘ TRÌNH</div>
        <div style={{fontSize:18,fontWeight:800,letterSpacing:-.5,background:"linear-gradient(90deg,#38bdf8,#a78bfa,#34d399,#f59e0b,#38bdf8)",backgroundSize:"200% auto",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",animation:"shimmer 5s linear infinite"}}>
          Hệ thống Tối ưu hóa Lộ trình
        </div>
        <div style={{fontSize:7.5,color:"#1e3a5f",marginTop:1}}>20 nút dữ liệu · 5 khu vực · GPS Haversine · click node để xem chi tiết</div>
      </div>

      {/* STAT ROW */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:6,width:"100%",maxWidth:920}}>
        {[
          {label:"HIỆU SUẤT GỐC", val:`${origKm.toFixed(1)} pts`,  sub:`~${kmToMin(origKm)} units`,                c:"#64748b"},
          {label:"TỐI ƯU",       val:curKm?`${curKm.toFixed(1)} pts`:"—",sub:curKm?`~${kmToMin(curKm)} units`:"",c:"#38bdf8"},
          {label:"CẢI THIỆN",    val:savedKm?`-${savedKm} pts`:"—",sub:savedKm?`-${improvement}%`:"",          c:"#34d399"},
          {label:"TÀI NGUYÊN",   val:savedKm?`${(fuelCost(+savedKm)/1000).toFixed(0)}k units`:"—",sub:"Tối ưu hóa 9%",c:"#f59e0b"},
          {label:"HỆ THỐNG / NĂM", val:savedKm?`${(fuelCost(+savedKm)*365/1e6).toFixed(1)}M pts`:"—",sub:"365 ngày",c:"#a78bfa"},
        ].map(s=>(
          <div key={s.label} style={{background:"#010509",border:`1px solid ${s.c}1a`,borderRadius:7,padding:"7px 6px",textAlign:"center"}}>
            <div style={{fontSize:6.5,color:"#0f2545",letterSpacing:1.5,marginBottom:2}}>{s.label}</div>
            <div style={{fontSize:15,fontWeight:700,color:s.c,letterSpacing:-.5}}>{s.val}</div>
            <div style={{fontSize:6.5,color:"#1e3a5f",marginTop:1}}>{s.sub}</div>
          </div>
        ))}
      </div>

         {/* CONTROLS */}
      <div style={{display:"flex",gap:7,flexWrap:"wrap",justifyContent:"center",alignItems:"center"}}>
        {/* toggles */}
        {[
          {key:"labels",  label:"📏 Nhãn km",   val:showLabels,   set:setShowLabels},
          {key:"clusters",label:"🗂 Vùng KV",   val:showClusters, set:setShowClusters},
          {key:"timeline",label:"⏱ Timeline",   val:showTimeline, set:setShowTimeline},
          {key:"code",    label:"💻 Xem Code",  val:showCode,     set:setShowCode},
        ].map(t=>(
          <button key={t.key} onClick={()=>t.set(v=>!v)}
            style={{background:t.val?"#0a2040":"#010509",border:`1px solid ${t.val?"#38bdf8":"#0a1e38"}`,color:t.val?"#38bdf8":"#334155",padding:"3px 10px",borderRadius:5,fontSize:7.5,cursor:"pointer",fontFamily:"inherit"}}>
            {t.label}
          </button>
        ))}
        <button onClick={resetView}
          style={{background:"#010509",border:"1px solid #0a1e38",color:"#64748b",padding:"3px 10px",borderRadius:5,fontSize:7.5,cursor:"pointer",fontFamily:"inherit"}}>
          🔍 Reset View
        </button>
        <div style={{width:1,height:14,background:"#0a1e38"}}/>
        <button onClick={reset} disabled={running}
          style={{background:"#010509",border:"1px solid #0a1e38",color:"#334155",padding:"3px 10px",borderRadius:5,fontSize:7.5,cursor:"pointer",fontFamily:"inherit"}}>
          ↺ Reset
        </button>
        <button onClick={run} disabled={running}
          style={{background:"#021830",border:"1px solid #38bdf8",color:"#38bdf8",padding:"3px 13px",borderRadius:5,fontSize:7.5,cursor:"pointer",fontFamily:"inherit"}}>
          {running?"⟳ Đang tính...":"▶ Tối ưu hóa"}
        </button>
        {running&&<button onClick={()=>{stopRef.current=true;setRunning(false);}}
          style={{background:"#1a0505",border:"1px solid #ef4444",color:"#ef4444",padding:"3px 10px",borderRadius:5,fontSize:7.5,cursor:"pointer",fontFamily:"inherit"}}>■ Dừng</button>}
      </div>

      {/* MAIN ROW */}
      <div style={{display:"flex",gap:11,flexWrap:"wrap",justifyContent:"center",width:"100%",maxWidth:920}}>
        
        {showCode && (
          <div style={{width: "100%", marginBottom: 20, animation: "fadein .3s ease"}}>
            <div style={{background: "#010509", border: "1px solid #38bdf844", borderRadius: 12, padding: 20}}>
              <div style={{fontSize: 10, color: "#38bdf8", letterSpacing: 2, marginBottom: 15, fontWeight: "bold"}}>MÃ NGUỒN THUẬT TOÁN (2-OPT & OR-OPT)</div>
              <pre style={{fontSize: 11, color: "#94a3b8", overflowX: "auto", background: "#000", padding: 15, borderRadius: 8, border: "1px solid #0a1e38"}}>
{`// 2-Opt: Hoán đổi hai cạnh để giảm tổng quãng đường
function twoOptPass(route, mat) {
  let best = [...route], bestD = totalDist(best, mat);
  for (let i = 1; i < n - 2; i++) {
    for (let j = i + 1; j < n - 1; j++) {
      const c = [...route.slice(0, i), ...route.slice(i, j + 1).reverse(), ...route.slice(j + 1)];
      const d = totalDist(c, mat);
      if (d < bestD - 0.001) { bestD = d; best = c; }
    }
  }
  return { route: best, dist: bestD };
}

// Or-Opt: Di chuyển một điểm đơn lẻ đến vị trí tốt hơn
function orOptPass(route, mat) {
  let best = [...route], bestD = totalDist(best, mat);
  for (let i = 1; i < n - 1; i++) {
    for (let j = 1; j < n - 1; j++) {
      if (i === j) continue;
      const r = [...route];
      const [node] = r.splice(i, 1);
      r.splice(j < i ? j : j - 1, 0, node);
      const d = totalDist(r, mat);
      if (d < bestD - 0.001) { bestD = d; best = r; }
    }
  }
  return { route: best, dist: bestD };
}`}
              </pre>
            </div>
          </div>
        )}

        {/* ─── MAP ─── */}
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          <div style={{background:"#010509",border:`1px solid ${running?activeColor+"44":"#0a1e38"}`,borderRadius:10,overflow:"hidden",position:"relative",boxShadow:running?`0 0 32px ${activeColor}15`:selected?`0 0 20px #a78bfa18`:"none",transition:"box-shadow .5s,border-color .5s"}}>
            <div style={{padding:"5px 12px",borderBottom:"1px solid #0a1e38",fontSize:7.5,letterSpacing:2,color:"#0f2545",display:"flex",justifyContent:"space-between",background:"#020810"}}>
              <span>BẢN ĐỒ DỮ LIỆU  ·  {NODES.length-1} NÚT DỮ LIỆU</span>
              <span style={{color:PHASE_COLOR[phase]}}>{PHASE_LABEL[phase]}</span>
            </div>

            <canvas ref={qRef} width={W} height={H} 
              style={{
                position:"absolute",
                top:29,
                left:0,
                pointerEvents:"none",
                zIndex:1,
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "0 0"
              }}/>

            <svg ref={svgRef} width={W} height={H} 
              style={{position:"relative",zIndex:2,display:"block",cursor:isPanning?"grabbing":"crosshair", touchAction:"none"}}
              onWheel={handleWheel}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              onClick={e=>{
                if (isPanning) return;
                // deselect if clicking empty area
                const rect=e.currentTarget.getBoundingClientRect();
                const mx=e.clientX-rect.left,my=e.clientY-rect.top;
                
                // Transform mouse coords back to original space
                const tx = (mx - pan.x) / zoom;
                const ty = (my - pan.y) / zoom;
                
                let hit=null;
                pts.forEach((p,i)=>{if(i<20&&Math.hypot(p.x-tx,p.y-ty)<12/zoom)hit=i;});
                setSelected(hit);
              }}>
              <defs>
                <filter id="ng2"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                <filter id="sg2"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                <filter id="txt"><feGaussianBlur stdDeviation=".5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                <marker id="arr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
                  <polygon points="0 0,5 2.5,0 5" fill={activeColor} fillOpacity=".55"/>
                </marker>
              </defs>

              <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
                {/* ── AREA CLUSTER POLYGONS ── */}
                {showClusters && areaClusters.map(cl=>(
                  cl.path && (
                    <g key={cl.area}>
                      <path d={cl.path} fill={cl.color} fillOpacity={.055} stroke={cl.color} strokeWidth={1} strokeOpacity={.2} strokeDasharray="5,4"/>
                      <text x={cl.cx} y={cl.cy-22} textAnchor="middle" fontSize={7} fill={cl.color} fillOpacity={.4} letterSpacing={1.5}>{cl.area.toUpperCase()}</text>
                    </g>
                  )
                ))}

                {/* original faint route when optimized */}
                {curKm && <path d={origPath} fill="none" stroke="#1e3a5f" strokeWidth={1} strokeOpacity={.35} strokeDasharray="3,5"/>}

                {/* entanglement */}
                {entangled.map(([a,b],ei)=>(
                  <line key={ei} x1={pts[a].x} y1={pts[a].y} x2={pts[b].x} y2={pts[b].y}
                    stroke="#a78bfa" strokeWidth={1.3} strokeDasharray="7,4"
                    style={{animation:"entangle .55s ease-in-out infinite"}} filter="url(#ng2)"/>
                ))}

                {/* optimized route with arrow markers */}
                <path d={curPath} fill="none" stroke={activeColor} strokeWidth={5} strokeOpacity={.09} filter="url(#sg2)"/>
                <path d={curPath} fill="none" stroke={activeColor} strokeWidth={1.6} strokeOpacity={.88}
                  markerMid="url(#arr)" style={{transition:"d .12s ease"}} pointerEvents="none"/>

                {/* Interactive segments for hover */}
                {segLabels.map((seg, i) => (
                  <g key={`seg-hover-${i}`}
                    onMouseEnter={() => setHoveredSeg(i)}
                    onMouseLeave={() => setHoveredSeg(null)}
                    style={{ cursor: "pointer" }}>
                    <line x1={seg.a.x} y1={seg.a.y} x2={seg.b.x} y2={seg.b.y}
                          stroke="transparent" strokeWidth={10} />
                    {hoveredSeg === i && (
                      <g transform={`translate(${seg.mx},${seg.my})`} style={{ pointerEvents: "none" }}>
                        <rect x={-25} y={-25} width={50} height={20} rx={4} fill="#0f172a" stroke={activeColor} strokeWidth={1} />
                        <text textAnchor="middle" fontSize={7} fill="#fff" y={-12}>
                          {seg.km.toFixed(1)}km · {seg.mn}ph
                        </text>
                      </g>
                    )}
                  </g>
                ))}

                {/* ── SEGMENT LABELS (km + min) ── */}
                {showLabels && segLabels.map((seg,i)=>{
                  if (seg.len<30) return null; // skip too-short segments
                  const km=seg.km.toFixed(1);
                  const mn=seg.mn;
                  return (
                    <g key={i} transform={`translate(${seg.mx},${seg.my})`}>
                      <rect x={-16} y={-9} width={32} height={17} rx={3} fill="#010509" fillOpacity={.82} stroke={activeColor} strokeWidth={.4} strokeOpacity={.35}/>
                      <text textAnchor="middle" fontSize={6} fill={activeColor} fillOpacity={.9} y={-1.5}>{km}km</text>
                      <text textAnchor="middle" fontSize={5.5} fill="#64748b" y={6.5}>{mn}ph</text>
                    </g>
                  );
                })}

                {/* ── NODES ── */}
                {pts.map((p,i)=>{
                  if (i===20) return null;
                  const active=pulseIdx.has(i)&&running;
                  const isSel=selected===i;
                  const nr=p.type==="depot"?9:p.type==="break"?4.5:6;
                  const nFill=p.type==="depot"?"#7f1d1d":p.type==="pickup"?"#78350f":p.type==="break"?"#1c2333":"#1e3a8a";
                  const nStroke=isSel?"#ffffff":TYPE_COLOR[p.type];
                  const routePos=route.indexOf(i);
                  const tl=timeline.find(t=>t.idx===i);
                  return (
                    <g key={i} style={{cursor:"pointer"}}>
                      {/* selection glow */}
                      {isSel&&<circle cx={p.x} cy={p.y} r={nr+7} fill="#a78bfa" fillOpacity={.15} stroke="#a78bfa" strokeWidth={1} strokeOpacity={.4}/>}
                      {/* ambient */}
                      <circle cx={p.x} cy={p.y} r={nr+4} fill={TYPE_COLOR[p.type]} fillOpacity={.1}/>
                      {/* pulse */}
                      {active&&<circle cx={p.x} cy={p.y} r={nr} fill="none" stroke={p.type==="depot"?"#fca5a5":"#a78bfa"} strokeWidth={1.5}
                        style={{animation:`${p.type==="depot"?"qdepot":"qpulse"} .9s ease-out infinite`}}/>}
                      {/* body */}
                      <circle cx={p.x} cy={p.y} r={nr} fill={nFill} stroke={nStroke} strokeWidth={isSel?2:1.4}
                        filter={active||isSel?"url(#ng2)":undefined}/>
                      {/* order number */}
                      {routePos>0&&routePos<route.length-1
                        ?<text x={p.x} y={p.y+2.5} textAnchor="middle" fontSize={5} fill="#f1f5f9" fontWeight="bold">{routePos}</text>
                        :<text x={p.x} y={p.y+2.5} textAnchor="middle" fontSize={5} fill="#f1f5f9" fontWeight="bold">D</text>
                      }
                      {/* on-time indicator dot */}
                      {tl&&curKm&&(
                        <circle cx={p.x+nr} cy={p.y-nr} r={2.5}
                          fill={tl.late?"#ef4444":tl.onTime?"#34d399":"#f59e0b"}/>
                      )}
                      {/* COD badge */}
                      {p.cod&&<text x={p.x+nr+1} y={p.y-nr+2} fontSize={5.5} fill="#fbbf24">$</text>}
                      {/* warning icon */}
                      {p.special.startsWith("⚠")&&<text x={p.x} y={p.y-nr-4} textAnchor="middle" fontSize={8}>⚠</text>}
                    </g>
                  );
                })}

                {/* ── LEGEND bottom-left ── */}
                {["deliver","pickup","break","depot"].map((t,i)=>(
                  <g key={t} transform={`translate(8,${H-52+i*13})`}>
                    <circle cx={5} cy={5} r={4.5} fill={TYPE_COLOR[t]} fillOpacity={.25} stroke={TYPE_COLOR[t]} strokeWidth={1}/>
                    <text x={13} y={9} fontSize={7} fill={TYPE_COLOR[t]} fillOpacity={.65}>{TYPE_LABEL[t]}</text>
                  </g>
                ))}

                {/* on-time legend */}
                {curKm&&(
                  <g transform={`translate(${W-75},${H-30})`}>
                    {[["#34d399","Đúng giờ"],["#f59e0b","±20ph"],["#ef4444","Trễ"]].map(([c,l],i)=>(
                      <g key={l} transform={`translate(0,${i*11})`}>
                        <circle cx={4} cy={4} r={2.5} fill={c}/>
                        <text x={10} y={8} fontSize={6.5} fill={c} fillOpacity={.7}>{l}</text>
                      </g>
                    ))}
                  </g>
                )}
              </g>
            </svg>
          </div>

          {/* ── TIMELINE BAR ── */}
          {showTimeline && (
            <div style={{background:"#010509",border:"1px solid #0a1e38",borderRadius:8,padding:"8px 12px",width:W-24}}>
              <div style={{fontSize:7,color:"#0f2545",letterSpacing:2,marginBottom:6}}>TIMELINE LỊCH TRÌNH  ·  07:30 → 19:45</div>
              <div style={{position:"relative",height:28}}>
                {/* track */}
                <div style={{position:"absolute",top:12,left:0,right:0,height:2,background:"#0a1e38",borderRadius:1}}/>
                {/* segments colored by area */}
                {timeline.slice(0,-1).map((tl,i)=>{
                  const next=timeline[i+1];
                  const x1=(tl.arrMin-DAY_START)/(DAY_END-DAY_START)*100;
                  const x2=(next.arrMin-DAY_START)/(DAY_END-DAY_START)*100;
                  const stop=NODES[tl.idx];
                  const color=AREA_COLOR[stop.area]||"#334155";
                  return (
                    <div key={i} style={{position:"absolute",top:11,left:`${x1}%`,width:`${Math.max(x2-x1,.3)}%`,height:4,background:color,opacity:.55,borderRadius:1}}/>
                  );
                })}
                {/* stop dots */}
                {timeline.map((tl,i)=>{
                  const stop=NODES[tl.idx];
                  const x=(tl.arrMin-DAY_START)/(DAY_END-DAY_START)*100;
                  const dotColor=tl.late?"#ef4444":tl.onTime?"#34d399":"#f59e0b";
                  return (
                    <div key={i} title={`${stop.name} · ${Math.floor(tl.arrMin/60)}:${String(tl.arrMin%60).padStart(2,"0")} · ${stop.tw}`}
                      style={{position:"absolute",top:8,left:`${x}%`,transform:"translateX(-50%)",width:6,height:6,borderRadius:"50%",background:dotColor,border:"1px solid #010509",cursor:"default",animation:timePtr&&Math.abs(tl.arrMin-timePtr)<3?"tlpulse .5s ease infinite":undefined}}/>
                  );
                })}
                {/* time pointer */}
                {timePtr && (
                  <div style={{position:"absolute",top:4,left:`${(timePtr-DAY_START)/(DAY_END-DAY_START)*100}%`,transform:"translateX(-50%)",width:1.5,height:22,background:"#38bdf8",borderRadius:1,opacity:.8}}/>
                )}
                {/* hour labels */}
                {[8,10,12,14,16,18].map(h=>(
                  <div key={h} style={{position:"absolute",top:20,left:`${(h*60-DAY_START)/(DAY_END-DAY_START)*100}%`,transform:"translateX(-50%)",fontSize:6,color:"#1e3a5f"}}>{h}h</div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ─── RIGHT PANEL ─── */}
        <div style={{display:"flex",flexDirection:"column",gap:9,width:320}}>

          {/* CLICK POPUP */}
          {selStop ? (
            <div style={{background:"#010509",border:`1px solid ${TYPE_COLOR[selStop.type]}44`,borderRadius:9,padding:"10px 12px",animation:"fadein .15s ease"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                <div>
                  <div style={{fontSize:7,color:TYPE_COLOR[selStop.type],letterSpacing:2,marginBottom:2}}>{TYPE_LABEL[selStop.type]}  ·  ĐIỂM {selected}</div>
                  <div style={{fontSize:12,fontWeight:700,color:"#e2e8f0",lineHeight:1.3}}>{selStop.name}</div>
                </div>
                <button onClick={()=>setSelected(null)} style={{background:"none",border:"none",color:"#334155",fontSize:14,cursor:"pointer",lineHeight:1}}>✕</button>
              </div>
              {[
                ["Khu vực",  selStop.area,                                AREA_COLOR[selStop.area]||"#64748b"],
                ["Lịch hẹn", selStop.tw,                                  "#38bdf8"],
                ["Đến lúc",  selTL?`${Math.floor(selTL.arrMin/60)}:${String(selTL.arrMin%60).padStart(2,"0")}`:"-","#94a3b8"],
                ["Trạng thái",selTL?(selTL.late?"⚠ Trễ giờ":selTL.onTime?"✓ Đúng giờ":"~ Sai lệch"):"-",
                              selTL?(selTL.late?"#ef4444":selTL.onTime?"#34d399":"#f59e0b"):"#334155"],
                ["Yêu cầu",  selStop.special,                             "#94a3b8"],
                ["Kiện hàng",selStop.pkg>0?`${selStop.pkg} kiện`:"—",     "#f59e0b"],
                ["COD",      selStop.cod?"Có thu tiền mặt":"Không",       selStop.cod?"#fbbf24":"#334155"],
                ["GPS",      `${selStop.lat}, ${selStop.lng}`,            "#1e3a5f"],
              ].map(([k,v,c])=>(
                <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"3px 0",borderBottom:"1px solid #0a1028"}}>
                  <span style={{fontSize:7.5,color:"#334155"}}>{k}</span>
                  <span style={{fontSize:7.5,color:c as string,textAlign:"right",maxWidth:170}}>{v}</span>
                </div>
              ))}
              {/* distance to next stop */}
              {selTL && selTL.pos < route.length-1 && (
                <div style={{marginTop:6,padding:"5px 8px",background:"#0a1028",borderRadius:5}}>
                  <div style={{fontSize:7,color:"#0f2545",marginBottom:2}}>ĐOẠN TIẾP THEO</div>
                  <div style={{fontSize:8,color:"#38bdf8"}}>
                    {mat[selected!][route[selTL.pos+1]].toFixed(1)} pts  ·  ~{kmToMin(mat[selected!][route[selTL.pos+1]])} units  →  {NODES[route[selTL.pos+1]].name}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{background:"#010509",border:"1px solid #0a1e38",borderRadius:9,padding:"10px 12px",textAlign:"center"}}>
              <div style={{fontSize:7,color:"#0f2545",letterSpacing:2,marginBottom:4}}>THÔNG TIN ĐIỂM DỪNG</div>
              <div style={{fontSize:8,color:"#1e3a5f"}}>Click vào node trên bản đồ để xem chi tiết</div>
              <div style={{fontSize:20,marginTop:6}}>👆</div>
            </div>
          )}
{/* CONVERGENCE */}
          <div style={{background:"#010509",border:"1px solid #0a1e38",borderRadius:8}}>
            <div style={{padding:"4px 12px",borderBottom:"1px solid #0a1e38",fontSize:7,color:"#0f2545",letterSpacing:2}}>
              ĐỒ THỊ HỘI TỤ  ·  vòng lặp {iter}
            </div>
            <svg width={cW} height={cH+14} style={{display:"block",margin:"0 auto"}}>
              <defs>
                <linearGradient id="cg4" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f59e0b"/><stop offset="45%" stopColor="#38bdf8"/><stop offset="100%" stopColor="#34d399"/>
                </linearGradient>
                <filter id="lg3"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>
              {chartPath?(
                <>
                  <path d={chartPath} fill="none" stroke="url(#cg4)" strokeWidth={3} strokeOpacity={.18} filter="url(#lg3)"/>
                  <path d={chartPath} fill="none" stroke="url(#cg4)" strokeWidth={1.5}/>
                  {(()=>{const last=history[history.length-1];const x=((history.length-1)/Math.max(history.length-1,1))*(cW-18)+9;const y=cH-6-((last.km-minKm)/(maxKm-minKm+.001))*(cH-14);return<><circle cx={x} cy={y} r={4.5} fill="#34d399" fillOpacity={.2}/><circle cx={x} cy={y} r={2.2} fill="#34d399"/></>;})()}
                </>
              ):(
                <text x={cW/2} y={cH/2+4} textAnchor="middle" fontSize={7.5} fill="#0a1e38">nhấn Tối ưu để xem</text>
              )}
            </svg>
          </div>

          {/* OPTIMIZATION PERFORMANCE */}
          <div style={{background:"#010509",border:"1px solid #0a1e38",borderRadius:8,padding:"7px 10px"}}>
            <div style={{fontSize:7,color:"#0f2545",letterSpacing:3,marginBottom:6}}>HIỆU NĂNG TỐI ƯU</div>
            {Object.keys(convergenceStats).length === 0 ? (
              <div style={{fontSize:7.5,color:"#0a1e38"}}>chưa có dữ liệu...</div>
            ) : (
              Object.entries(convergenceStats).map(([algo, stats]) => (
                <div key={algo} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4,paddingBottom:4,borderBottom:"1px solid #0a1028"}}>
                  <div style={{display:"flex",flexDirection:"column"}}>
                    <span style={{fontSize:7.5,color:PHASE_COLOR[algo] || "#38bdf8",fontWeight:700}}>{PHASE_LABEL[algo] || algo}</span>
                    <span style={{fontSize:6,color:"#334155"}}>{stats.iters} vòng lặp</span>
                  </div>
                  <span style={{fontSize:8,color:"#e2e8f0"}}>{stats.time.toFixed(0)}ms</span>
                </div>
              ))
            )}
          </div>

          {/* LOG */}
          <div style={{background:"#010509",border:"1px solid #0a1e38",borderRadius:8,padding:"7px 10px",height:130,overflowY:"auto"}}>
            <div style={{fontSize:7,color:"#0f2545",letterSpacing:3,marginBottom:4}}>NHẬT KÝ THỰC THI</div>
            {log.length===0
              ?<div style={{fontSize:7.5,color:"#0a1e38"}}>chờ lệnh tối ưu...</div>
              :log.map((l,i)=><div key={i} className="logline" style={{fontSize:7.5,color:l.c,lineHeight:1.8}}>{l.msg}</div>)
            }
          </div>

          {/* IMPACT */}
          <div style={{background:"#010509",border:"1px solid #0a1e38",borderRadius:8,padding:"7px 10px"}}>
            <div style={{fontSize:7,color:"#0f2545",letterSpacing:3,marginBottom:6}}>TÁC ĐỘNG THỰC TẾ</div>
            {[
              {icon:"⚡",label:"1 phiên / ngày",   val:savedKm?`-${savedKm} pts  /  -${(fuelCost(+savedKm)/1000).toFixed(0)}k units`:"—",       c:"#38bdf8"},
              {icon:"📅",label:"1 phiên / tháng",  val:savedKm?`-${(fuelCost(+savedKm)*30/1000).toFixed(0)}k units`:"—",                   c:"#a78bfa"},
              {icon:"💎",label:"100 phiên / năm",  val:savedKm?`-${(fuelCost(+savedKm)*365*100/1e6).toFixed(0)}M units`:"—",                     c:"#34d399"},
              {icon:"🌿",label:"Năng lượng / ngày",    val:savedKm?`-${((+savedKm)*.162).toFixed(2)} kWh`:"—",                                    c:"#f59e0b"},
              {icon:"⏱",label:"Thời gian xử lý",      val:savedKm?`-${kmToMin(+savedKm)} units/ngày`:"—",                                        c:"#64748b"},
            ].map(r=>(
              <div key={r.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4,paddingBottom:4,borderBottom:"1px solid #0a1028"}}>
                <span style={{fontSize:7.5,color:"#334155"}}>{r.icon} {r.label}</span>
                <span style={{fontSize:8,color:r.c,fontWeight:700}}>{r.val}</span>
              </div>
            ))}
            <div style={{fontSize:6.5,color:"#0f2545",marginTop:3}}>* Hiệu suất 9 pts/100 units · 23.000 units/L · CO₂ 162g/pts · avg 40 pts/unit</div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{display:"flex",gap:14,fontSize:7,color:"#0f2545",flexWrap:"wrap",justifyContent:"center"}}>
        {Object.entries(AREA_COLOR).map(([a,c])=>(
          <span key={a} style={{display:"flex",gap:4,alignItems:"center"}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:c,display:"inline-block"}}/>{a}
          </span>
        ))}
        <span style={{color:"#0a1e38"}}>·</span>
        {Object.entries(TYPE_COLOR).map(([t,c])=>(
          <span key={t} style={{display:"flex",gap:4,alignItems:"center"}}>
            <span style={{width:6,height:6,borderRadius:"50%",background:c,display:"inline-block"}}/>{TYPE_LABEL[t]}
          </span>
        ))}
      </div>
    </div>
  );
}
