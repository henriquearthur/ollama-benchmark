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
    timestamp: string;
}

export interface OllamaResponse {
    model: string;
    response: string;
    done: boolean;
    total_duration?: number;
    load_duration?: number;
    prompt_eval_count?: number;
    eval_count?: number;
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
