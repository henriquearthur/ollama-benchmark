import dotenv from 'dotenv';
import { BenchmarkRunner } from './benchmark/runner';
import { MODELS } from './config/models.config';
import { CSVReporter } from './reporters/csv-reporter';
import logger from './services/logger.service';

// Load environment variables
dotenv.config();

async function main() {
    try {
        // Parse command line arguments
        const args = process.argv.slice(2);
        const benchmarkName = args[0] || undefined;

        logger.info('╔════════════════════════════════════════════════════════════════════════════╗');
        logger.info('║                    OLLAMA MODEL BENCHMARK SYSTEM                           ║');
        logger.info('╚════════════════════════════════════════════════════════════════════════════╝');
        logger.info('');

        if (benchmarkName) {
            logger.info(`Benchmark name: ${benchmarkName}`);
        }

        // Validate configuration
        if (!process.env.OLLAMA_URL) {
            logger.warn('OLLAMA_URL not set in .env file, using default: http://localhost:11434');
        }

        if (MODELS.length === 0) {
            logger.error('No models configured for benchmarking. Please add models to src/config/models.config.ts');
            process.exit(1);
        }

        logger.info(`Models to benchmark: ${MODELS.map(m => m.model).join(', ')}`);
        logger.info('');

        // Initialize runner and reporter
        const runner = new BenchmarkRunner();
        const reporter = new CSVReporter();

        // Run benchmarks
        const results = await runner.runAll(MODELS);

        // Generate and save CSV report
        logger.info('\nGenerating reports...');
        const csvPath = await reporter.saveResults(results, benchmarkName);
        const markdownPath = await reporter.saveMarkdownReport(results, benchmarkName);

        // Print summary
        reporter.printSummary(results);

        logger.info('');
        logger.info(`✓ Benchmark completed successfully!`);
        logger.info(`✓ CSV report saved to: ${csvPath}`);
        logger.info(`✓ Markdown report saved to: ${markdownPath}`);
        logger.info('');

    } catch (error: any) {
        logger.error('Fatal error during benchmark execution:');
        logger.error(error.message);
        if (error.stack) {
            logger.error(error.stack);
        }
        process.exit(1);
    }
}

// Run the benchmark
main();
