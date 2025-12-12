import { PromptConfig } from '../types';

/**
 * Prompt configuration for benchmarking
 * 
 * - warmup: Used to warm up the model before actual benchmarking
 * - benchmarks: Array of 5 prompts that will be used for the actual benchmark
 * 
 * All models will use the same prompts for fair comparison
 * Modify these prompts to test different scenarios
 */
export const PROMPTS: PromptConfig = {
    warmup: 'Hello, please respond with a simple greeting.',

    benchmarks: [
        'What is the capital of France? Please provide a brief answer.',
        'Explain what artificial intelligence is in one sentence.',
        'Write a short poem about technology.',
        'What are the three primary colors? List them.',
        'Describe the water cycle in 2-3 sentences.',
    ]
};
