import axios, { AxiosInstance } from 'axios';
import https from 'https';
import { OllamaGenerateRequest, OllamaPullRequest, OllamaResponse } from '../types';
import logger from './logger.service';

export class OllamaService {
    private client: AxiosInstance;
    private baseURL: string;

    constructor() {
        this.baseURL = process.env.OLLAMA_URL || 'http://localhost:11434';
        this.client = axios.create({
            baseURL: this.baseURL,
            timeout: 300000, // 5 minutes timeout for model operations
            headers: {
                'Content-Type': 'application/json',
            },
            // Ignore SSL certificate validation for self-signed certificates
            httpsAgent: new https.Agent({
                rejectUnauthorized: false
            })
        });

        logger.info(`Ollama service initialized with URL: ${this.baseURL}`);
    }

    /**
     * Load/pull a model from Ollama
     * This ensures the model is available before benchmarking
     */
    async loadModel(modelName: string): Promise<{ success: boolean; duration: number; error?: string }> {
        const startTime = Date.now();

        try {
            logger.info(`Loading model: ${modelName}`);

            const request: OllamaPullRequest = {
                name: modelName,
                stream: false
            };

            await this.client.post('/api/pull', request);

            const duration = Date.now() - startTime;
            logger.info(`Model ${modelName} loaded successfully in ${duration}ms`);

            return { success: true, duration };
        } catch (error: any) {
            const duration = Date.now() - startTime;
            const errorMessage = error.response?.data?.error || error.message || 'Unknown error';

            logger.error(`Failed to load model ${modelName}: ${errorMessage}`);

            return {
                success: false,
                duration,
                error: errorMessage
            };
        }
    }

    /**
     * Generate a response from the model for a given prompt
     */
    async generate(modelName: string, prompt: string): Promise<{ success: boolean; duration: number; response?: string; inputTokens?: number; outputTokens?: number; tokensPerSecond?: number; error?: string }> {
        const startTime = Date.now();

        try {
            const request: OllamaGenerateRequest = {
                model: modelName,
                prompt: prompt,
                stream: false
            };

            const response = await this.client.post<OllamaResponse>('/api/generate', request);

            const duration = Date.now() - startTime;
            const inputTokens = response.data.prompt_eval_count || 0;
            const outputTokens = response.data.eval_count || 0;

            // Calculate tokens per second (based on generation time, not total time)
            let tokensPerSecond = 0;
            if (response.data.eval_duration && outputTokens > 0) {
                // eval_duration is in nanoseconds, convert to seconds
                const evalTimeInSeconds = response.data.eval_duration / 1e9;
                tokensPerSecond = outputTokens / evalTimeInSeconds;
            }

            return {
                success: true,
                duration,
                response: response.data.response,
                inputTokens,
                outputTokens,
                tokensPerSecond
            };
        } catch (error: any) {
            const duration = Date.now() - startTime;
            const errorMessage = error.response?.data?.error || error.message || 'Unknown error';

            logger.error(`Failed to generate response for model ${modelName}: ${errorMessage}`);

            return {
                success: false,
                duration,
                error: errorMessage
            };
        }
    }

    /**
     * Check if Ollama service is available
     */
    async checkHealth(): Promise<boolean> {
        try {
            await this.client.get('/');
            logger.info('Ollama service is healthy');
            return true;
        } catch (error: any) {
            logger.error(`Ollama service is not available: ${error.message}`);
            return false;
        }
    }
}
