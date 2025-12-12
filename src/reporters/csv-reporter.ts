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
     * Convert milliseconds to seconds with 3 decimal places
     */
    private msToSeconds(value: number | undefined): string {
        return value !== undefined ? (value / 1000).toFixed(3) : '';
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
            'Load Time (s)',
            'Warmup Time (s)',
            'Warmup Input Tokens',
            'Warmup Output Tokens',
            'Average Prompt Time (s)',
            'Total Input Tokens',
            'Total Output Tokens',
            'Average Tokens/Second',
            'Total Time (s)',
            'Timestamp'
        ];

        const rows = results.map(result => [
            this.escapeCSVField(result.model),
            this.msToSeconds(result.loadTime),
            this.msToSeconds(result.warmupTime),
            result.warmupInputTokens?.toString() || '',
            result.warmupOutputTokens?.toString() || '',
            this.msToSeconds(result.averagePromptTime),
            result.totalInputTokens?.toString() || '',
            result.totalOutputTokens?.toString() || '',
            this.formatNumber(result.averageTokensPerSecond),
            this.msToSeconds(result.totalTime),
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
     * Generate Markdown content from benchmark results
     */
    private generateMarkdownContent(results: BenchmarkResult[]): string {
        const timestamp = new Date().toISOString();
        const successCount = results.filter(r => r.status === 'success').length;
        const failedCount = results.filter(r => r.status === 'failed').length;

        let markdown = `# Benchmark Report\n\n`;
        markdown += `**Generated:** ${timestamp}\n\n`;
        markdown += `**Summary:** ${successCount} successful, ${failedCount} failed out of ${results.length} models\n\n`;
        markdown += `---\n\n`;

        // Results table
        markdown += `## Results\n\n`;
        markdown += `| Model | Load Time | Warmup | Avg Response | Tokens/sec | Total Tokens |\n`;
        markdown += `|-------|-----------|--------|--------------|------------|-------------|\n`;

        results.forEach(result => {
            if (result.status === 'success') {
                const totalTokens = (result.totalInputTokens || 0) + (result.totalOutputTokens || 0);
                markdown += `| ${result.model} `;
                markdown += `| ${this.msToSeconds(result.loadTime)}s `;
                markdown += `| ${this.msToSeconds(result.warmupTime)}s `;
                markdown += `| ${this.msToSeconds(result.averagePromptTime)}s `;
                markdown += `| ${this.formatNumber(result.averageTokensPerSecond)} `;
                markdown += `| ${totalTokens} |\n`;
            } else {
                markdown += `| ${result.model} | ❌ Failed | - | - | - | - |\n`;
            }
        });

        markdown += `\n---\n\n`;

        // Detailed metrics
        markdown += `## Detailed Metrics\n\n`;
        results.forEach(result => {
            markdown += `### ${result.model}\n\n`;

            if (result.status === 'failed') {
                markdown += `**Status:** ❌ Failed\n\n`;
                markdown += `**Error:** ${result.errorMessage}\n\n`;
            } else {
                markdown += `**Status:** ✅ Success\n\n`;
                markdown += `- **Load Time:** ${this.msToSeconds(result.loadTime)}s\n`;
                markdown += `- **Warmup Time:** ${this.msToSeconds(result.warmupTime)}s\n`;
                markdown += `- **Average Response Time:** ${this.msToSeconds(result.averagePromptTime)}s\n`;
                markdown += `- **Input Tokens:** ${result.totalInputTokens || 0}\n`;
                markdown += `- **Output Tokens:** ${result.totalOutputTokens || 0}\n`;
                markdown += `- **Throughput:** ${this.formatNumber(result.averageTokensPerSecond)} tokens/sec\n`;
                markdown += `- **Total Time:** ${this.msToSeconds(result.totalTime)}s\n\n`;
            }
        });

        return markdown;
    }

    /**
     * Save benchmark results to Markdown file
     */
    async saveMarkdownReport(results: BenchmarkResult[], customName?: string): Promise<string> {
        try {
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
            const filename = customName
                ? `benchmark_${customName}_${timestamp}.md`
                : `benchmark_${timestamp}.md`;
            const filepath = path.join(this.outputDir, filename);
            const markdownContent = this.generateMarkdownContent(results);

            fs.writeFileSync(filepath, markdownContent, 'utf-8');

            logger.info(`Markdown report saved to: ${filepath}`);
            return filepath;
        } catch (error: any) {
            logger.error(`Failed to save Markdown report: ${error.message}`);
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
                logger.info(`Load Time: ${this.msToSeconds(result.loadTime)} s`);
                logger.info(`Warmup Time: ${this.msToSeconds(result.warmupTime)} s`);
                logger.info(`Average Prompt Time: ${this.msToSeconds(result.averagePromptTime)} s`);
                logger.info(`Total Tokens: ${result.totalInputTokens || 0} input, ${result.totalOutputTokens || 0} output`);
                logger.info(`Average Tokens/Second: ${this.formatNumber(result.averageTokensPerSecond)}`);
                logger.info(`Total Time: ${this.msToSeconds(result.totalTime)} s`);
            }
        });

        logger.info('='.repeat(80));
    }
}
