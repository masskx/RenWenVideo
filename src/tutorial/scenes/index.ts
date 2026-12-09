import React from 'react';
import {CamKey, SceneProps, SfxEvent} from '../ui';
import {ochiaiClaudeCodeScenes} from './ochiai-claude-code';
import {aiAgentTeamScenes} from './ai-agent-team';
import {teslaRoadsterScenes} from './tesla-roadster-flight';
import {agentRoadmapScenes} from './agent-engineer-roadmap';
import {magpieLessonsScenes} from './magpie-lessons';
import {reaQuickstartScenes} from './rea-quickstart';
import {workbuddySkillsScenes} from './workbuddy-15-skills';
import {anatomyScenes} from './anatomy-explain';
import {deepseekVsOpusScenes} from './deepseek-vs-opus55';
import {deepseekIdentityScenes} from './deepseek-identity';
import {headroomScenes} from './headroom';
import {orbitScenes} from './orbit-360-doubao';
import {huashuMotionScenes} from './huashu-motion-skill';
import {awesomeSeedanceScenes} from './awesome-seedance';
import {stickerAlphaScenes} from './sticker-alpha-method';
import {sweetyHanddrawScenes} from './sweety-handdraw-video';
import {digitalCleanupScenes} from './ai-digital-cleanup-cn';
import {faceswapScamScenes} from './ai-faceswap-scam';
import {literalCrawlerScenes} from './literal-web-crawler';
import {php2shellScenes} from './php2shell-overtime';
import {litellmPoisonScenes} from './litellm-pypi-poison';
import {litellmCinemaScenes} from './litellm-pypi-poison-cinema';
import {claudeProactiveScenes} from './claude-proactive-agent';
import {claudeProactiveCinemaScenes} from './claude-proactive-agent-cinema';
import {deepseekDeepinferScenes} from './deepseek-deepinfer';
import {agentComputeHijackScenes} from './agent-compute-hijack';
import {aiSameTakeOnHumansScenes} from './ai-same-take-on-humans';
import {tibetQuakeAiRumorScenes} from './tibet-quake-ai-rumor';
import {vibeKnowledgeDouyinScenes} from './vibe-knowledge-douyin';
import {agentComputeHijackV2Scenes} from './agent-compute-hijack-v2';
import {agentComputeHijackV3Scenes} from './agent-compute-hijack-v3';
import {kimiK31ProScenes} from './kimi-k3-1-pro';
import {vibeOpusVideoTutorialScenes} from './vibe-opus-video-tutorial';
import {lateNightEmoScenes} from './late-night-emo';
import {gheistGithubSecretsScenes} from './gheist-github-secrets';
import {claudeGeorgiaPaywallScenes} from './claude-georgia-paywall';
import {anthropicS1IpoScenes} from './anthropic-s1-ipo';
import {openaiEthFalseScenes} from './openai-eth-false';
import {anthropicPhdCareerResetScenes} from './anthropic-phd-career-reset';
import {aiMoreWorkBurnoutScenes} from './ai-more-work-burnout';
import {suanliHubUnderseaDcScenes} from './suanli-hub-undersea-dc';
import {LORA_POSTERS, offgridLoraHutPingScenes} from './offgrid-lora-hut-ping';
import {gemini4CarbonScenes} from './gemini4-carbon';
import {llmSamePromptScenes} from './llm-same-prompt-diff-output';
import {mistralLarge4Scenes} from './mistral-large4-open-weights';
import {huashuBudgetScenes} from './huashu-motion-1d95';
import {netSixProtocolsScenes} from './net-six-protocols';
import {claudeTeardownScenes} from './claude-teardown-3d-sim';
import {patrolRobotScenes} from './patrol-robot-5-guards';
import {deepseekSuperagentScenes} from './deepseek-superagent';
import {weightSpaceScenes} from './weight-space-programming';
import {altmanDramScenes} from './altman-dram-pc-waste';
import {chipsScenes} from './chips-cpu-gpu-npu-tpu';
import {openaiImages26Scenes} from './openai-images-2-6-gif';
import {opensshMuslScenes} from './openssh-musl-auth-bypass-ai';
import {usDatacenterPauseScenes} from './us-ai-datacenter-pause';
import {NRTA_SCENES} from './nrta-ai-duanju-regulate';
import {SEEDANCE_WORKFLOW_SCENES} from './seedance-claude-video-workflow';
import {APACHE_H2_SCENES} from './apache-http2-rce-ai-found';
import {NVIDIA_BOARD_SCENES} from './nvidia-board-oust-huang';
import {NVIDIA_RESIGNS_SCENES} from './nvidia-huang-resigns';
import {XUPT_HALF_RADIO_POSTERS, XUPT_HALF_RADIO_SCENES} from './xupt-half-radio';
import {OFFICE_SKILLS_SCENES} from './office-skills-tierlist';
import {PNP_POSTERS, PNP_SCENES} from './p-vs-np-agent-fleet';
import {OL_POSTERS, OL_SCENES} from './openai-ai-development-limits';
import type {CoverRatio} from '../types';

export type SceneComponent = React.FC<SceneProps & {credit: string}> & {sfx?: (cue: SceneProps['cue'], dur: number) => SfxEvent[];
  camera?: (cue: SceneProps['cue'], dur: number) => CamKey[]; hud?: boolean; backdrop?: React.FC<SceneProps>};

// One file per tutorial; visual keys must be unique across files.
export const sceneRegistry: Record<string, SceneComponent> = {
  ...reaQuickstartScenes,
  ...ochiaiClaudeCodeScenes,
  ...workbuddySkillsScenes,
  ...magpieLessonsScenes,
  ...aiAgentTeamScenes,
  ...teslaRoadsterScenes,
  ...agentRoadmapScenes,
  ...anatomyScenes,
  ...deepseekVsOpusScenes,
  ...deepseekIdentityScenes,
  ...headroomScenes,
  ...orbitScenes,
  ...huashuMotionScenes,
  ...awesomeSeedanceScenes,
  ...stickerAlphaScenes,
  ...sweetyHanddrawScenes,
  ...digitalCleanupScenes,
  ...faceswapScamScenes,
  ...literalCrawlerScenes,
  ...php2shellScenes,
  ...litellmPoisonScenes,
  ...litellmCinemaScenes,
  ...claudeProactiveScenes,
  ...claudeProactiveCinemaScenes,
  ...deepseekDeepinferScenes,
  ...agentComputeHijackScenes,
  ...aiSameTakeOnHumansScenes,
  ...tibetQuakeAiRumorScenes,
  ...vibeKnowledgeDouyinScenes,
  ...agentComputeHijackV2Scenes,
  ...agentComputeHijackV3Scenes,
  ...kimiK31ProScenes,
  ...vibeOpusVideoTutorialScenes,
  ...lateNightEmoScenes,
  ...gheistGithubSecretsScenes,
  ...claudeGeorgiaPaywallScenes,
  ...anthropicS1IpoScenes,
  ...openaiEthFalseScenes,
  ...anthropicPhdCareerResetScenes,
  ...aiMoreWorkBurnoutScenes,
  ...suanliHubUnderseaDcScenes,
  ...offgridLoraHutPingScenes,
  ...gemini4CarbonScenes,
  ...llmSamePromptScenes,
  ...mistralLarge4Scenes,
  ...huashuBudgetScenes,
  ...netSixProtocolsScenes,
  ...claudeTeardownScenes,
  ...patrolRobotScenes,
  ...deepseekSuperagentScenes,
  ...weightSpaceScenes,
  ...altmanDramScenes,
  ...chipsScenes,
  ...openaiImages26Scenes,
  ...opensshMuslScenes,
  ...usDatacenterPauseScenes,
  ...NRTA_SCENES,
  ...SEEDANCE_WORKFLOW_SCENES,
  ...APACHE_H2_SCENES,
  ...NVIDIA_BOARD_SCENES,
  ...NVIDIA_RESIGNS_SCENES,
  ...XUPT_HALF_RADIO_SCENES,
  ...OFFICE_SKILLS_SCENES,
  ...PNP_SCENES,
  ...OL_SCENES,
};

/**
 * Cover posters (coverCard.poster, docs/video-craft/封面.md §〇): a film draws its own cover per ratio, in its own world —
 * full bleed, its own type, palette and hero object — instead of the generic card or a frozen frame.
 */
export const posterRegistry: Record<string, React.FC<{ratio: CoverRatio; w: number; h: number}>> = {
  ...XUPT_HALF_RADIO_POSTERS,
  ...PNP_POSTERS,
  ...OL_POSTERS,
  ...LORA_POSTERS,
};
