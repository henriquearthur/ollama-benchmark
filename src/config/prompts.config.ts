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
    warmup: 'Write a brief introduction about yourself in 2-3 sentences.',

    benchmarks: [
        'Explain the differences between machine learning, deep learning, and artificial intelligence. Include examples of real-world applications for each concept.',

        'Write a Python function that implements the Fibonacci sequence using recursion with memoization. Include comments explaining the optimization technique and provide an example of how to use it.',

        'Analyze the potential impacts of quantum computing on current encryption methods. Discuss both the challenges it presents and possible solutions the cybersecurity industry might adopt.',

        'Create a detailed business plan outline for a sustainable tech startup focused on reducing electronic waste. Include market analysis, revenue model, and key challenges.',

        'Compare and contrast microservices architecture with monolithic architecture. Explain when each approach is most appropriate, including trade-offs in terms of scalability, maintenance, and deployment complexity.',
    ]
};
