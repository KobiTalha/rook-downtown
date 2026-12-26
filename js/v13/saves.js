'use strict';
/* V13 rolling local snapshots and read-only save-slot comparison. No schema rewrite. */
(function(R){
 const V=R.V13;if(!V||!R.store)return;
 const SNAP='rook_v13_rolling_saves',keys=['rook_dino_hi','rook_dino_board','rook_dino_medals','rook_dino_stats','rook_v7_cleared','rook_v7_skills','rook_v7_charms','rook_v7_palettes','rook_v7_achievements','rook_v7_lore','rook_v7_seen','rook_v7_timeattack','rook_v8_stage_records','rook_v8_hero_mastery','rook_v8_weapon_mastery','rook_v8_profile','rook_v8_endings','rook_v9_story','rook_v9_runs','rook_v9_custom_runs','rook_v9_ta_splits','rook_v9_tower_best','rook_v9_suspend','rook_v12_mastery','rook_v12_highlights','rook_v13_state','rook_v13_sanctuary','rook_v13_safehouse','rook_v13_mission_stats','rook_v13_weapon_mastery','rook_v13_boss_records','rook_v13_hero_stats','rook_v13_hud_offset'];
 const get=R.store.get.bind(R.store),set=R.store.set.bind(R.store);
 let busy=false;
 function list(){const a=V.read(SNAP,[]),slot=R.store.getSlot?R.store.getSlot():1;return Array.isArray(a)?a.filter(x=>x&&x.slot===slot):[];}
 function storeSnapshot(key,value){
  if(value==null||String(value).length>65000)return;
  const a=list();a.push({key,value:String(value),at:Date.now(),slot:R.store.getSlot?R.store.getSlot():1});
  V.write(SNAP,a.slice(-18));
 }
 R.store.set=function(key,value){
  if(!busy&&keys.includes(key)){
   busy=true;try{const prev=get(key,null);if(prev!=null&&String(prev)!==String(value))storeSnapshot(key,prev);}catch(_){}finally{busy=false;}
  }
  return set(key,value);
 };
 R.V13.saves={
  snapshots:list,
  restore(index){const a=list(),s=a[index];if(!s||!keys.includes(s.key))return false;set(s.key,s.value);return true;},
  compare(){
   const result=[];
   const known=['rook_dino_hi','rook_dino_stats','rook_v7_skills','rook_v7_charms','rook_v8_profile','rook_v9_story_progress'];
   for(let slot=1;slot<=3;slot++){
    const prefix=slot===1?'':'rook_s'+slot+'_',row={slot,score:0,stages:0,achievements:0,skillPoints:0,storyChoices:0};
    try{
     const score=localStorage.getItem(prefix+'rook_dino_hi');row.score=Number(score)||0;
     const stats=JSON.parse(localStorage.getItem(prefix+'rook_dino_stats')||'{}');row.stages=Number(stats.stagesCleared)||0;
     const ach=JSON.parse(localStorage.getItem(prefix+'rook_v7_achievements')||'[]');row.achievements=Array.isArray(ach)?ach.length:0;
     const skills=JSON.parse(localStorage.getItem(prefix+'rook_v7_skills')||'{}');row.skillPoints=Number(skills.sp)||0;
     const story=JSON.parse(localStorage.getItem(prefix+'rook_v9_story')||'{}');row.storyChoices=Object.keys(story.choices||{}).length;
    }catch(_){}
    result.push(row);
   }
   return result;
  },
  schema(){return R.SaveManager&&R.SaveManager.SCHEMA_VER||10;}
 };
})(window.ROOK);
