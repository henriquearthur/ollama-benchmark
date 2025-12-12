import { PROMPTS } from '../config/prompts.config';
import logger from '../services/logger.service';
import { OllamaService } from '../services/ollama.service';
import { BenchmarkConfig, BenchmarkResult } from '../types';

export class BenchmarkRunner {
    private ollamaService: OllamaService;

    constructor() {
        this.ollamaService = new OllamaService();
    }

    /**
     * Run benchmark for a single model
     */
    async benchmarkModel(config: BenchmarkConfig): Promise<BenchmarkResult> {
        const { model } = config;
        const startTime = Date.now();

        logger.info('='.repeat(80));
        logger.info(`Starting benchmark for model: ${model}`);
        logger.info('='.repeat(80));

        const result: BenchmarkResult = {
            model,
            status: 'success',
            timestamp: new Date().toISOString()
        };

        try {
            // Step 1: Load the model
            logger.info(`Step 1/3: Loading model ${model}...`);
            const loadResult = await this.ollamaService.loadModel(model);

            if (!loadResult.success) {
                throw new Error(`Failed to load model: ${loadResult.error}`);
            }

            result.loadTime = loadResult.duration;
            logger.info(`✓ Model loaded in ${loadResult.duration}ms`);

            // Step 2: Warm-up
            logger.info(`Step 2/3: Running warm-up...`);
            const warmupResult = await this.ollamaService.generate(model, PROMPTS.warmup);

            if (!warmupResult.success) {
                throw new Error(`Warm-up failed: ${warmupResult.error}`);
            }

            result.warmupTime = warmupResult.duration;
            logger.info(`✓ Warm-up completed in ${warmupResult.duration}ms`);

            // Step 3: Run 5 benchmark prompts
            logger.info(`Step 3/3: Running benchmark prompts...`);
            const promptTimes: number[] = [];

            for (let i = 0; i < PROMPTS.benchmarks.length; i++) {
                const promptNumber = i + 1;
                const prompt = PROMPTS.benchmarks[i];

                logger.info(`  → Executing prompt ${promptNumber}/5...`);
                const promptResult = await this.ollamaService.generate(model, prompt);

                if (!promptResult.success) {
                    throw new Error(`Prompt ${promptNumber} failed: ${promptResult.error}`);
                }

                promptTimes.push(promptResult.duration);

                // Store individual prompt times
                switch (i) {
                    case 0: result.prompt1Time = promptResult.duration; break;
                    case 1: result.prompt2Time = promptResult.duration; break;
                    case 2: result.prompt3Time = promptResult.duration; break;
                    case 3: result.prompt4Time = promptResult.duration; break;
                    case 4: result.prompt5Time = promptResult.duration; break;
                }

                logger.info(`  ✓ Prompt ${promptNumber} completed in ${promptResult.duration}ms`);
            }

            // Calculate average
            result.averagePromptTime = promptTimes.reduce((a, b) => a + b, 0) / promptTimes.length;
            result.totalTime = Date.now() - startTime;

            logger.info(`✓ All prompts completed. Average time: ${result.averagePromptTime.toFixed(2)}ms`);
            logger.info(`✓ Total benchmark time: ${result.totalTime}ms`);
            logger.info(`✓ Benchmark completed successfully for ${model}`);

        } catch (error: any) {
            result.status = 'failed';
            result.errorMessage = error.message || 'Unknown error';
            result.totalTime = Date.now() - startTime;

            logger.error(`✗ Benchmark failed for ${model}: ${result.errorMessage}`);
        }

        return result;
    }

    /**
     * Run benchmarks for all configured models
     */
    async runAll(models: BenchmarkConfig[]): Promise<BenchmarkResult[]> {
        logger.info(`Starting benchmark suite for ${models.length} model(s)`);

        // Check Ollama service health before starting
        const isHealthy = await this.ollamaService.checkHealth();
        if (!isHealthy) {
            throw new Error('Ollama service is not available. Please ensure Ollama is running.');
        }

        const results: BenchmarkResult[] = [];

        for (const modelConfig of models) {
            const result = await this.benchmarkModel(modelConfig);
            results.push(result);

            // Add a small delay between models to avoid overwhelming the system
            if (models.indexOf(modelConfig) < models.length - 1) {
                logger.info('Waiting 2 seconds before next model...\n');
                await this.delay(2000);
            }
        }

        logger.info(`\nBenchmark suite completed. Processed ${results.length} model(s)`);
        return results;
    }

    /**
     * Utility function to add delay
     */
    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
