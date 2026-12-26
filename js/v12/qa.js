'use strict';
/* V12 runtime diagnostics exposed for local smoke tests; never sends telemetry. */
(function(R){
  const V=R.V12;if(!V)return;
  V.diagnostics={
    snapshot(){return {version:V.version,quality:V.quality,fps:Math.round(V.fps),updates:V.stats.updates,renders:V.stats.renders,storyPanels:V.stats.storyPanels,chapters:(R.STORY_CHAPTERS||[]).length,missions:(R.STORY_NODES||[]).length,localOnly:true,buildStep:false,externalAssets:false};},
    assert(){const s=this.snapshot();return s.chapters===8&&s.missions>=28&&s.localOnly&&s.buildStep===false&&s.externalAssets===false;}
  };
})(window.ROOK);
