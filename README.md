# AI Model Benchmark System

Automated benchmarking system for LLM models via API. Built with Node.js + TypeScript.

## 🎯 Purpose

Measure and compare performance metrics of multiple LLM models with consistent test scenarios. The system executes warm-up and benchmark prompts, then generates comprehensive CSV reports with timing and token usage statistics.

## ✨ Features

- ✅ **Performance metrics** - Response times, token counts, and throughput (tokens/second)
- ✅ **Automated execution** - Sequential testing across multiple models
- ✅ **CSV export** - Timestamped reports with all metrics in seconds
- ✅ **Resilient** - Continues testing even if individual models fail
- ✅ **Configurable** - Easy model and prompt configuration
- ✅ **Comprehensive logging** - Console and file-based logging

## 🚀 Quick Start

### Prerequisites

- Node.js v18+
- API endpoint configured (supports Ollama API format)

### Installation

```bash
npm install
```

### Configuration

1. **Environment setup**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env`:
   ```env
   OLLAMA_URL=http://localhost:11434
   LOG_LEVEL=info
   ```

2. **Configure models** in `src/config/models.config.ts`
   ```typescript
   export const MODELS: BenchmarkConfig[] = [
     { model: 'llama2' },
     { model: 'mistral' },
   ];
   ```

3. **Configure prompts** (optional) in `src/config/prompts.config.ts`

### Usage

```bash
# Development mode
npm run benchmark:dev

# With custom report name
npm run benchmark:dev my-test

# Production mode
npm run benchmark
```

## 📊 Output

### CSV Report

Generated reports include:
- **Model identification** and execution status
- **Timing metrics** (seconds) - Load time, warm-up, and individual prompt execution times
- **Token metrics** - Input/output token counts for each prompt
- **Performance metrics** - Average tokens per second
- **Timestamp** - ISO 8601 format

Example output files:
```
output/benchmark_2025-12-12T10-30-00.csv
output/benchmark_my-test_2025-12-12T22-15-30.csv
```

### Key Metrics

| Metric | Description |
|--------|-------------|
| Load Time | Model initialization duration |
| Warm-up Time | First execution time (model warming) |
| Prompt Times | Individual execution times for 5 benchmark prompts |
| Average Prompt Time | Mean execution time across prompts |
| Input/Output Tokens | Token counts per prompt |
| Tokens/Second | Throughput metric (generation speed) |
| Total Time | End-to-end benchmark duration |

## 🔧 Configuration

### Adding Models

Edit `src/config/models.config.ts`:
```typescript
export const MODELS: BenchmarkConfig[] = [
  { model: 'model-1' },
  { model: 'model-2' },
  { model: 'model-3' },
];
```

### Customizing Prompts

Edit `src/config/prompts.config.ts`:
```typescript
export const PROMPTS: PromptConfig = {
  warmup: 'Your warm-up prompt',
  benchmarks: [
    'Benchmark prompt 1',
    'Benchmark prompt 2',
    'Benchmark prompt 3',
    'Benchmark prompt 4',
    'Benchmark prompt 5',
  ]
};
```

### Logging

Configure in `.env`:
```env
LOG_LEVEL=info  # Options: error, warn, info, debug
```

Logs are saved to:
- `logs/benchmark.log` - All logs
- `logs/error.log` - Errors only

## 📂 Project Structure

```
ai-benchmark/
├── src/
│   ├── benchmark/       # Benchmark orchestration
│   ├── config/          # Model and prompt configuration
│   ├── reporters/       # CSV report generation
│   ├── services/        # API client and logging
│   ├── types/           # TypeScript definitions
│   └── index.ts         # Entry point
├── output/              # Generated CSV reports
├── logs/                # Log files
└── .env                 # Environment configuration
```

## ⚙️ Technical Stack

- **Runtime**: Node.js + TypeScript
- **HTTP Client**: Axios (with SSL validation bypass for self-signed certs)
- **Logging**: Winston (console + file)
- **Output**: CSV format with comprehensive metrics

## 📜 License

MIT
