/** The measurements this explanation shows, from Joshua Warren's comparison (issue #17). Index 0 is dense, 1 is MoE. */
export const SOURCE_URL = 'https://joshuawarren.com/blog/dense-vs-moe-head-to-head-selfforge/';
export const DENSE = 0;
export const MOE = 1;
export const EXPERTS = 256;
export const ACTIVE_EXPERTS = 8;
export const MEMORY_GB = [16.94, 35.5] as const;
export const READ_TOKENS_PER_SECOND = [255, 159] as const;
export const WRITE_TOKENS_PER_SECOND = [50, 110] as const;
/** The whole job, 110 tasks from question to checked answer, and the part of it the model spent reading and writing. */
export const JOB_SECONDS = [289.7, 243.0] as const;
export const MODEL_SECONDS = [104.2, 66.0] as const;
export const WHOLE_JOB_RATIO = 1.19;
