export interface BenchmarkConfig {
    model: string;
}

export interface BenchmarkResult {
    model: string;
    status: 'success' | 'failed';
    errorMessage?: string;
    loadTime?: number;
    warmupTime?: number;
    prompt1Time?: number;
    prompt2Time?: number;
    prompt3Time?: number;
    prompt4Time?: number;
    prompt5Time?: number;
    averagePromptTime?: number;
    totalTime?: number;
    // Token metrics
    warmupInputTokens?: number;
    warmupOutputTokens?: number;
    prompt1InputTokens?: number;
    prompt1OutputTokens?: number;
    prompt2InputTokens?: number;
    prompt2OutputTokens?: number;
    prompt3InputTokens?: number;
    prompt3OutputTokens?: number;
    prompt4InputTokens?: number;
    prompt4OutputTokens?: number;
    prompt5InputTokens?: number;
    prompt5OutputTokens?: number;
    totalInputTokens?: number;
    totalOutputTokens?: number;
    averageTokensPerSecond?: number;
    timestamp: string;
}

export interface OllamaResponse {
    model: string;
    response: string;
    done: boolean;
    total_duration?: number;
    load_duration?: number;
    prompt_eval_count?: number;
    prompt_eval_duration?: number;
    eval_count?: number;
    eval_duration?: number;
}

export interface OllamaGenerateRequest {
    model: string;
    prompt: string;
    stream: boolean;
}

export interface OllamaPullRequest {
    name: string;
    stream: boolean;
}

export interface PromptConfig {
    warmup: string;
    benchmarks: string[];
}
