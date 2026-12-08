// This catalog is deliberately explicit. Only public files listed here can be read.
export const sharedWritingFiles = [
  'core/runtime-contract.md',
  'core/anti-ai-rules.md',
  'core/ai_slop_commandments.md',
  'core/voice-profile.md',
  'core/voice-profile-template.md',
  'onboarding/ONBOARDING.md',
  'onboarding/claude-code-mode.md',
  'onboarding/subject-mode.md'
];

export const writingWorkflows = {
  'chapter-checkpoint': { title: 'Save a chapter checkpoint', description: 'Save the stopping line and unresolved editorial question for an existing chapter.', files: ['skills/world-builder/chapter-resume.md'] },
  audit: { title: 'Writing audit', description: 'Review, critique, edit, or revise existing writing.', files: ['skills/audit/SKILL.md'] },
  'failure-library': { title: 'AI writing failure patterns', description: 'Explain or diagnose AI writing patterns.', files: ['skills/failure-library/SKILL.md'] },
  linkedin: { title: 'LinkedIn writing', description: 'Develop or review LinkedIn posts and articles.', files: ['skills/linkedin/SKILL.md'] },
  'newsletter-creative': { title: 'Creative newsletter', description: 'Develop or review narrative newsletters and personal essays.', files: ['skills/newsletter-creative/SKILL.md', 'skills/newsletter-creative/scripted-essay-reference.md'] },
  'newsletter-technical': { title: 'Technical newsletter', description: 'Develop or review explanatory and technical newsletters.', files: ['skills/newsletter-technical/SKILL.md'] },
  outline: { title: 'Writing outline', description: 'Develop or revise an outline and structure an idea.', files: ['skills/outline/SKILL.md'] },
  'sales-copy': { title: 'Sales copy', description: 'Develop or review sales pages and email sequences.', files: ['skills/sales-copy/SKILL.md'] },
  'scene-structure': { title: 'Fiction scene', description: 'Develop or review fiction scenes and narrative prose.', files: ['skills/scene-structure/SKILL.md'] },
  'script-writing': { title: 'Scripts and screenplays', description: 'Develop or review scripts, screenplays and video essays.', files: ['skills/script-writing/SKILL.md', 'skills/scene-structure/SKILL.md', 'skills/script-writing/craft-reference.md'] },
  'substack-notes': { title: 'Substack Notes', description: 'Develop or review standalone Substack Notes.', files: ['skills/substack-notes/SKILL.md'] },
  tweets: { title: 'Tweets and X threads', description: 'Develop or review tweets and X threads.', files: ['skills/tweets/SKILL.md'] },
  voice: { title: 'Writing voice', description: 'Create, inspect or update a writing voice profile.', files: ['skills/voice/SKILL.md'] },
  'web-copy': { title: 'Website copy', description: 'Develop or review website and landing-page copy.', files: ['skills/web-copy/SKILL.md'] },
  'world-builder': { title: 'Story world-building', description: 'Develop fictional worlds, map manuscripts, or save and resume a chapter.', files: ['skills/world-builder/SKILL.md', 'skills/world-builder/questioner.md', 'skills/world-builder/skeleton-template.md', 'skills/world-builder/manuscript-ingest.md', 'skills/world-builder/obsidian-output.md', 'skills/world-builder/chapter-resume.md'] }
};

export const worldBuilderResources = [
  { file: 'index.md', name: 'world-builder-index', title: 'World-builder workflows',
    description: 'Choose a workflow for a chapter checkpoint, world-building or manuscript mapping.' },
  { file: 'chapter-resume.md', name: 'chapter-resume', title: 'Save and resume a chapter',
    description: 'Save my place in this chapter. Where did I leave off? Recover the stopping line and open editorial question.' }
];

export const writingFilesToLoad = [...new Set([
  ...worldBuilderResources.map(({ file }) => 'skills/world-builder/' + file),
  ...sharedWritingFiles,
  ...Object.values(writingWorkflows).flatMap(workflow => workflow.files)
])];
