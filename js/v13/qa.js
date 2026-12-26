'use strict';
/* V13 static and runtime contracts; local diagnostics only. */
(function(R){const V=R.V13;if(!V)return;V.diagnostics={snapshot(){return {version:V.version,localOnly:true,weaponUpgrade:true,sanctuary:!!V.sanctuary,safehouse:!!V.safehouse,missions:!!V.missions,controls:!!V.controls,rollingAutosaves:!!V.persistence,stages:R.STAGES&&R.STAGES.length,slots:R.SaveManager&&R.SaveManager.getSlotSummaries().length};},assert(){const s=this.snapshot();return s.version==='13.0.0'&&s.localOnly&&s.weaponUpgrade&&s.stages===14&&s.slots===3;}};})(window.ROOK);
