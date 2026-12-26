import React from "react";
import {Canvas} from "@react-three/fiber";
import {OrbitControls,Float,Text} from "@react-three/drei";

function Gift({gift,index}){
 const colors={"أحمر":"#c51f3a","فوشيا":"#e52b75","برتقالي":"#f18a24","وردي":"#e9a0b0","أبيض":"#fff1e5","كريمي":"#e6c9a9","أسود":"#292329","بنفسجي":"#9162a2","أزرق":"#5b9fc7","أخضر":"#6b9b70","ذهبي":"#c9a044","فضي":"#b8bdc4"};
 const color=colors[gift.appearance?.color]||["#c51f3a","#e52b75","#f18a24","#e9a0b0"][index%4];
 return <group position={[Math.cos(index*1.7)*3.1,0.55,Math.sin(index*1.7)*2.7]}>
  <mesh castShadow><boxGeometry args={[.78,.72,.72]}/><meshStandardMaterial color={color} roughness={.35}/></mesh>
  <mesh position={[0,.39,0]}><boxGeometry args={[.84,.12,.78]}/><meshStandardMaterial color="#f8d4c4"/></mesh>
  <mesh position={[0,.52,0]}><torusGeometry args={[.16,.035,8,20]}/><meshStandardMaterial color="#fff0df"/></mesh>
 </group>
}
function Cake({cake}){
 const isTower=cake?.includes("توت")||cake?.includes("ماكارون")||cake?.includes("سينابون");
 return <group position={[0,1.45,0]}>
  <mesh castShadow><cylinderGeometry args={isTower?[.7,.98,1.35,48]:[.95,.95,.85,48]}/><meshStandardMaterial color={cake?.includes("توت")?"#a91535":"#f3d5c9"} roughness={.28}/></mesh>
  {Array.from({length:24}).map((_,i)=>{const a=i*Math.PI/12;return <mesh key={i} position={[Math.cos(a)*.83,.25,Math.sin(a)*.83]}><sphereGeometry args={[.13,14,14]}/><meshStandardMaterial color={cake?.includes("توت")?"#d82b4e":"#fff0e6"}/></mesh>})}
  <mesh position={[0,.85,0]}><cylinderGeometry args={[.025,.025,.42,10]}/><meshStandardMaterial color="#fff0c7" emissive="#ffb64b" emissiveIntensity={.3}/></mesh>
  <mesh position={[0,1.1,0]}><sphereGeometry args={[.075,12,12]}/><meshStandardMaterial color="#ff9d26" emissive="#ff8a22" emissiveIntensity={2}/></mesh>
 </group>
}
function Balloons(){
 return <group>{[[-3,3,0],[-2.4,3.5,-.2],[2.5,3.4,-.2],[3.1,3,0]].map((p,i)=><Float key={i} speed={1.2} floatIntensity={.12}><mesh position={p}><sphereGeometry args={[.42,24,24]}/><meshStandardMaterial color={["#e94a32","#f08c22","#e72e72","#c51f3a"][i]} roughness={.3}/></mesh></Float>)}
 <Text position={[0,4.2,-.4]} fontSize={1.05} color="#c51f3a" anchorX="center">18</Text></group>
}
export default function Room({gifts=[],design={}}){
 const wall=design.wall?.value||"#f0d8cc";
 return <div className="scene"><Canvas shadows camera={{position:[0,5.2,10],fov:43}}>
  <color attach="background" args={["#e9d6ca"]}/><ambientLight intensity={1.25}/><directionalLight position={[4,8,5]} intensity={2} castShadow/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.06,0]} receiveShadow><planeGeometry args={[18,18]}/><meshStandardMaterial color="#c89c7e"/></mesh>
  <mesh position={[0,2.65,-4.5]}><boxGeometry args={[12,5.5,.25]}/><meshStandardMaterial color={wall}/></mesh>
  <mesh position={[0,2.7,-4.32]}><boxGeometry args={[5.5,3.7,.08]}/><meshStandardMaterial color="#6ca9ca" emissive="#4c8eae" emissiveIntensity={.28}/></mesh>
  <mesh position={[0,1.95,-4.1]}><boxGeometry args={[.1,3.9,.15]}/><meshStandardMaterial color="#c6a28c"/></mesh>
  <mesh position={[-2.8,2.7,-4.08]}><boxGeometry args={[.12,3.9,.15]}/><meshStandardMaterial color="#c6a28c"/></mesh>
  <mesh position={[2.8,2.7,-4.08]}><boxGeometry args={[.12,3.9,.15]}/><meshStandardMaterial color="#c6a28c"/></mesh>
  <mesh position={[-3.1,2.55,-3.95]} rotation={[0,0,-.05]}><boxGeometry args={[.9,5,.15]}/><meshStandardMaterial color="#d8b99e"/></mesh>
  <mesh position={[3.1,2.55,-3.95]} rotation={[0,0,.05]}><boxGeometry args={[.9,5,.15]}/><meshStandardMaterial color="#d8b99e"/></mesh>
  <mesh position={[0,.95,0]}><cylinderGeometry args={[2.25,2.25,.13,64]}/><meshStandardMaterial color="#f5e6dc"/></mesh>
  <mesh position={[0,1.38,0]}><cylinderGeometry args={[1.48,1.48,.8,48]}/><meshStandardMaterial color="#f0d6cc"/></mesh>
  <mesh position={[0,1.81,0]}><cylinderGeometry args={[1.52,1.52,.1,48]}/><meshStandardMaterial color="#fff0e5"/></mesh>
  <Cake cake={design.cake||"برج توت أحمر"}/>
  {design.balloons!==false&&<Balloons/>}
  {gifts.map((g,i)=><Gift gift={g} index={i} key={g.id||i}/>)}
  <OrbitControls enablePan={false} minDistance={7} maxDistance={14} maxPolarAngle={Math.PI/2.05}/>
 </Canvas></div>
}