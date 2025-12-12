import fs from 'fs';
import path from 'path';
import logger from '../services/logger.service';
import { BenchmarkResult } from '../types';

export class CSVReporter {
    private outputDir: string;

    constructor() {
        this.outputDir = path.join(process.cwd(), 'output');
        this.ensureOutputDirectory();
    }

    /**
     * Ensure the output directory exists
     */
    private ensureOutputDirectory(): void {
        if (!fs.existsSync(this.outputDir)) {
            fs.mkdirSync(this.outputDir, { recursive: true });
            logger.info(`Created output directory: ${this.outputDir}`);
        }
    }

    /**
     * Generate a timestamped filename
     */
    private generateFilename(customName?: string): string {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        if (customName) {
            return `benchmark_${customName}_${timestamp}.csv`;
        }
        return `benchmark_${timestamp}.csv`;
    }

    /**
     * Format a number to 2 decimal places or return empty string if undefined
     */
    private formatNumber(value: number | undefined): string {
        return value !== undefined ? value.toFixed(2) : '';
    }

    /**
     * Escape CSV field (handle commas and quotes in text)
     */
    private escapeCSVField(field: string): string {
        if (field.includes(',') || field.includes('"') || field.includes('\n')) {
            return `"${field.replace(/"/g, '""')}"`;
        }
        return field;
    }

    /**
     * Generate CSV content from benchmark results
     */
    private generateCSVContent(results: BenchmarkResult[]): string {
        const headers = [
            'Model',
            'Status',
            'Error Message',
            'Load Time (ms)',
            'Warmup Time (ms)',
            'Prompt 1 Time (ms)',
            'Prompt 2 Time (ms)',
            'Prompt 3 Time (ms)',
            'Prompt 4 Time (ms)',
            'Prompt 5 Time (ms)',
            'Average Prompt Time (ms)',
            'Total Time (ms)',
            'Timestamp'
        ];

        const rows = results.map(result => [
            this.escapeCSVField(result.model),
            result.status,
            this.escapeCSVField(result.errorMessage || ''),
            this.formatNumber(result.loadTime),
            this.formatNumber(result.warmupTime),
            this.formatNumber(result.prompt1Time),
            this.formatNumber(result.prompt2Time),
            this.formatNumber(result.prompt3Time),
            this.formatNumber(result.prompt4Time),
            this.formatNumber(result.prompt5Time),
            this.formatNumber(result.averagePromptTime),
            this.formatNumber(result.totalTime),
            result.timestamp
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.join(','))
        ].join('\n');

        return csvContent;
    }

    /**
     * Save benchmark results to CSV file
     */
    async saveResults(results: BenchmarkResult[], customName?: string): Promise<string> {
        try {
            const filename = this.generateFilename(customName);
            const filepath = path.join(this.outputDir, filename);
            const csvContent = this.generateCSVContent(results);

            fs.writeFileSync(filepath, csvContent, 'utf-8');

            logger.info(`CSV report saved to: ${filepath}`);
            return filepath;
        } catch (error: any) {
            logger.error(`Failed to save CSV report: ${error.message}`);
            throw error;
        }
    }

    /**
     * Print a summary of results to console
     */
    printSummary(results: BenchmarkResult[]): void {
        logger.info('='.repeat(80));
        logger.info('BENCHMARK SUMMARY');
        logger.info('='.repeat(80));

        const successCount = results.filter(r => r.status === 'success').length;
        const failedCount = results.filter(r => r.status === 'failed').length;

        logger.info(`Total models tested: ${results.length}`);
        logger.info(`Successful: ${successCount}`);
        logger.info(`Failed: ${failedCount}`);
        logger.info('-'.repeat(80));

        results.forEach(result => {
            logger.info(`\nModel: ${result.model}`);
            logger.info(`Status: ${result.status}`);

            if (result.status === 'failed') {
                logger.info(`Error: ${result.errorMessage}`);
            } else {
                logger.info(`Load Time: ${this.formatNumber(result.loadTime)} ms`);
                logger.info(`Warmup Time: ${this.formatNumber(result.warmupTime)} ms`);
                logger.info(`Average Prompt Time: ${this.formatNumber(result.averagePromptTime)} ms`);
                logger.info(`Total Time: ${this.formatNumber(result.totalTime)} ms`);
            }
        });

        logger.info('='.repeat(80));
    }
}
