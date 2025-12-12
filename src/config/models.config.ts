import { BenchmarkConfig } from '../types';

/**
 * List of models to benchmark
 * Add or remove models from this array to customize your benchmark suite
 */
export const MODELS: BenchmarkConfig[] = [
    { model: 'granite4:micro' },
    { model: 'llama3.2:1b' }
];
