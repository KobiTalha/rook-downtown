'use strict';
/* V12 story extension: four new consequential forks, character arcs and route endings. */
(function(R){
  const V=R.V12;if(!V||!R.STORY_SCENES||!R.StoryCampaign||!R.StoryProgress)return;
  const P=(speaker,text,extra)=>Object.assign({speaker,text},extra||{});
  const hero={speaker:'HERO',heroLines:{rook:'I will not let this city become a laboratory.',jack:'My garage is a home. I know what home costs.',hanna:'No more living things treated as equipment.',cyber:'I was built to predict outcomes. I choose one.',kai:'The pack is family. We bring them home.'}};
  const add=(id,spec)=>{if(!R.STORY_SCENES[id])R.STORY_SCENES[id]=spec;};
  add('v12_ch1_garage_choice',{title:'THE GARAGE DOOR',music:'street',choice:{id:'garage_fate',prompt:'THE SYNDICATE HAS JACK’S GARAGE. SAVE THE PEOPLE OR SAVE THE ENGINE ROOM?',a:{id:'people',label:'EVACUATE THE NEIGHBORS',hint:'THE BLOCK REMEMBERS WHO YOU SAVED'},b:{id:'engine',label:'SECURE THE ENGINE CORE',hint:'THE CADILLAC GETS A NEW EDGE'}},panels:[P('JACK','That lift is older than me. The people upstairs are not.'),P('HANNA','We can save both only if we stop pretending time is free.'),hero]});
  add('v12_ch2_ghost_choice',{title:'THE LAST TRAIN',music:'train',choice:{id:'train_fate',prompt:'THE TRAIN IS EMPTYING INTO THE DARK. WHAT MATTERS MOST?',a:{id:'eggs',label:'RESCUE THE EGGS',hint:'THE HATCHERY WILL REMEMBER'},b:{id:'evidence',label:'STEAL THE MANIFEST',hint:'EXPOSE THE SYNDICATE'}},panels:[P('IRON CONDUCTOR','You cannot save cargo and keep the schedule.'),P('KAI','They are not cargo. They are afraid.'),hero]});
  add('v12_ch6_climb_choice',{title:'THE FLOODGATE PROMISE',music:'sewer',choice:{id:'flood_fate',prompt:'THE GATE CAN SAVE THE LOWER BLOCK OR THE HATCHERY TUNNEL. CHOOSE.',a:{id:'block',label:'SAVE THE LOWER BLOCK',hint:'CIVILIANS SURVIVE THE FLOOD'},b:{id:'hatchery',label:'SAVE THE HATCHERY',hint:'THE PACK STAYS TOGETHER'}},panels:[P('HANNA','I will remember what we leave behind.'),P('CYBER-ROOK','A choice is not clean because the numbers are clean.'),hero]});
  add('v12_ch8_silence_choice',{title:'WHAT COMES AFTER',music:'orbital',choice:{id:'future_fate',prompt:'THE COLLAR NETWORK IS DEAD. WHAT SHOULD HAPPEN TO ITS TECHNOLOGY?',a:{id:'destroy',label:'DESTROY THE NETWORK',hint:'NO ONE CAN REBUILD THE CAGES'},b:{id:'release',label:'RELEASE THE RESEARCH',hint:'HEAL THE DAMAGE, ACCEPT THE RISK'}},panels:[P('CYBER-ROOK','If I erase the network, I erase the proof of what I was.'),P('ROOK','You are not the machine they built. You are the one standing here.'),hero]});
  // v17.0.0 #9 Harbor Branching Choice after Stage 7 (Rust Dockyards) with real Stage 8 & 9 gameplay consequences
  add('v17_ch5_harbor_choice',{title:'PIER 9 · BARGE CALL',music:'harbor',choice:{id:'harbor_fate',prompt:'IRONJAW\'S BARGE IS SINKING. FREE THE CAGED DINOS OR RAID THE WEAPON LOCKER?',a:{id:'free_herd',label:'FREE THE CAGED HERD',hint:'RESCUED MOUNT JOINS YOU IN STAGES 8 & 9 (+2 SANCTUARY)'},b:{id:'sink_barge',label:'RAID & SINK THE BARGE',hint:'HEAVY WEAPON CACHE + 110 GOLD IN STAGES 8 & 9'}},panels:[P('HANNA','Half the hold is caged stegosaurs. The other half is Syndicate ordnance.'),P('JACK','We only have thirty seconds before the gantry drops.'),hero]});
  const cliffhangers={
    ch1_garage:'The collar pulse came from inside Jack’s old Cadillac. Someone had been using his garage as a relay.',
    ch2_ghosthold:'The manifest names a buyer who officially died twelve years ago: King Rex.',
    ch3_breach:'Rex was not Fessenden’s general. He was negotiating to replace him.',
    ch4_floodcity:'The rain carries a second signal. The collars are listening for a voice, not a command.',
    ch5_dockyards:'Ironjaw\'s manifest links the harbor smuggling fleet straight to Amber Quarry and Substation 9.',
    ch5_exhibit:'The mirror was not copying faces. It was printing memories from the people who touched the glass.',
    ch6_climb:'The floodgate was opened from the carrier above. Someone wanted the lower city to choose who survived.',
    ch7_ramp:'The carrier powered up before the crew reached the deck. It has been awake and watching.',
    ch8_titan:'The Titan is silent. A new voice comes through the dead collar network: ARCHIVE ONLINE.'
  };
  Object.keys(cliffhangers).forEach(id=>{
    const sceneId=id+'_post';
    const scene=R.STORY_SCENES[sceneId]||(R.STORY_SCENES[sceneId]={title:'CHAPTER CLIFFHANGER',music:'boss',panels:[]});
    scene.panels=scene.panels||[];
    if(!scene.panels.some(p=>p.text===cliffhangers[id])) scene.panels.push(P('ARCHIVE SIGNAL',cliffhangers[id],{color:'#c084fc',comp:'close'}));
  });
  const characterBeats={
    ch1_garage_post:[P('JACK','I kept the garage locked because I thought it was the only thing I could protect. The neighbors had the door open before I got back.')],
    ch4_quiet:[P('ROOK','I keep trying to be the wall. A wall cannot ask for help. A crew can.',{color:'#facc15'}),P('HANNA','Then stop standing alone in front of us. Stand with us.',{color:'#38bdf8'})],
    ch6_quiet:[P('CYBER-ROOK','My first memory is a command. My first real memory is the crew ignoring it and staying beside me.',{color:'#22d3ee'}),P('KAI','That is what a pack does. It stays when the noise stops.',{color:'#4ade80'})],
    ch7_ramp_post:[P('KAI','I used to think keeping the pack safe meant keeping it close. The hatchlings are teaching me to let them run.',{color:'#4ade80'})],
    ch8_silence_post:[P('HANNA','A sanctuary is not a cage with softer lights. The gate stays open.',{color:'#38bdf8'}),P('CYBER-ROOK','I do not need to know every future to choose this one.',{color:'#22d3ee'})]
  };
  Object.keys(characterBeats).forEach(id=>{
    const scene=R.STORY_SCENES[id]||(R.STORY_SCENES[id]={title:'AFTER THE FIGHT',music:'street',quiet:true,panels:[]});
    scene.panels=scene.panels||[];
    characterBeats[id].forEach(panel=>{if(!scene.panels.some(p=>p.text===panel.text))scene.panels.push(panel);});
  });
  const oldChoice=R.StoryCampaign.choiceSceneId.bind(R.StoryCampaign);
  R.StoryCampaign.choiceSceneId=function(node){
    const ids={ch1_garage:'v12_ch1_garage_choice',ch2_ghosthold:'v12_ch2_ghost_choice',ch5_dockyards:'v17_ch5_harbor_choice',ch6_climb:'v12_ch6_climb_choice',ch8_silence:'v12_ch8_silence_choice'};
    return ids[node&&node.id]||oldChoice(node);
  };
  V.story={
    version:2,
    getChoice(id){
      return R.StoryProgress&&R.StoryProgress.getChoice?R.StoryProgress.getChoice(id):null;
    },
    ending(){
      const c=R.StoryProgress.load().choices||{};
      const humane=['people','eggs','free_herd','block','release'].filter((k,i)=>[c.garage_fate,c.train_fate,c.harbor_fate,c.flood_fate,c.future_fate][i]===k).length;
      const pragmatic=['engine','evidence','sink_barge','hatchery','destroy'].filter((k,i)=>[c.garage_fate,c.train_fate,c.harbor_fate,c.flood_fate,c.future_fate][i]===k).length;
      return humane>=3?'SANCTUARY':pragmatic>=3?'IRON DAWN':'SCARRED PEACE';
    },
    recordEnding(){if(this.recorded)return this.recorded;const ending=this.ending();V.write('rook_v12_story_ending',{ending,choices:R.StoryProgress.load().choices||{},at:Date.now()});this.recorded=ending;return ending;}
  };
  const applyStoryLoad=R.StoryCampaign.applyAfterLoad.bind(R.StoryCampaign);
  R.StoryCampaign.applyAfterLoad=function(){
    applyStoryLoad();
    const W=R.World,node=R.STORY_NODES[W&&W.storyNodeIdx];
    if(!W||!node)return;
    W.v12ChoiceApplied=W.v12ChoiceApplied||{};
    if(W.v12ChoiceApplied[node.id])return;
    const c=R.StoryProgress.load().choices||{};
    if(node.id==='ch2_highway'){
      if(c.garage_fate==='engine')W.gold=(W.gold||0)+70;
      if(c.garage_fate==='people')W.rescueCount=(W.rescueCount||0)+1;
    }
    if(node.id==='ch3_canyon'){
      if(c.train_fate==='evidence')W.gold=(W.gold||0)+90;
      if(c.train_fate==='eggs')W.rescueCount=(W.rescueCount||0)+2;
    }
    if(node.id==='ch7_babies'){
      if(c.flood_fate==='block')W.gold=(W.gold||0)+80;
      if(c.flood_fate==='hatchery')W.rescueCount=(W.rescueCount||0)+2;
    }
    W.v12ChoiceApplied[node.id]=true;
  };
})(window.ROOK);
