# Ollama Model Benchmark System

Sistema completo de benchmark para modelos do Ollama via API, desenvolvido em Node.js + TypeScript.

## 📋 Funcionalidades

- ✅ **Carregamento de modelo** com medição de tempo
- ✅ **Aquecimento (warm-up)** com prompt simples
- ✅ **5 prompts de benchmark** com tempos individuais
- ✅ **Cálculo automático** de médias
- ✅ **Relatórios CSV** detalhados e timestamped
- ✅ **Logs completos** em console e arquivo
- ✅ **Tratamento de erros** robusto (continua benchmarks mesmo com falhas)
- ✅ **Fácil configuração** de modelos e prompts

## 🚀 Instalação

### Pré-requisitos

- Node.js (v18 ou superior)
- Ollama instalado e rodando ([https://ollama.ai](https://ollama.ai))
- Pelo menos um modelo Ollama baixado

### Setup

1. **Clone/navegue para o diretório do projeto**

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure o ambiente**
   ```bash
   cp .env.example .env
   ```
   
   Edite o arquivo `.env` se necessário:
   ```env
   OLLAMA_URL=http://localhost:11434
   LOG_LEVEL=info
   ```

4. **Configure os modelos** em `src/config/models.config.ts`
   ```typescript
   export const MODELS: BenchmarkConfig[] = [
     { model: 'llama2' },
     { model: 'mistral' },
     { model: 'codellama' },
   ];
   ```

5. **Configure os prompts** (opcional) em `src/config/prompts.config.ts`

## 🎯 Uso

### Executar benchmark

**Modo desenvolvimento (sem build):**
```bash
npm run benchmark:dev
```

**Com nome personalizado:**
```bash
npm run benchmark:dev meu-teste
# Gera: output/benchmark_meu-teste_2025-12-12T10-30-00.csv
```

**Modo produção (com build):**
```bash
npm run benchmark
```

**Produção com nome personalizado:**
```bash
npm run benchmark meu-teste
```

### Outros comandos

```bash
npm run build        # Compilar TypeScript
npm run dev          # Rodar sem build
npm run clean        # Limpar diretório dist
```

## 📊 Fluxo do Benchmark

Para cada modelo configurado:

1. **Carregar o modelo** via API do Ollama
   - Tempo de carregamento é registrado
   
2. **Executar warm-up** com prompt simples
   - Tempo de aquecimento é registrado

3. **Executar 5 prompts de benchmark**
   - Cada prompt tem seu tempo registrado individualmente
   - Média é calculada automaticamente

4. **Gerar relatório CSV** com todos os dados

## 📂 Estrutura do Projeto

```
ai-benchmark/
├── src/
│   ├── benchmark/
│   │   └── runner.ts              # Engine principal do benchmark
│   ├── config/
│   │   ├── models.config.ts       # Configuração de modelos
│   │   └── prompts.config.ts      # Configuração de prompts
│   ├── reporters/
│   │   └── csv-reporter.ts        # Gerador de relatórios CSV
│   ├── services/
│   │   ├── logger.service.ts      # Serviço de logging
│   │   └── ollama.service.ts      # Cliente da API Ollama
│   ├── types/
│   │   └── index.ts               # Definições TypeScript
│   └── index.ts                   # Ponto de entrada
├── output/                        # Relatórios CSV gerados
├── logs/                          # Arquivos de log
├── .env                           # Configurações de ambiente
├── .env.example                   # Exemplo de configurações
├── package.json
├── tsconfig.json
└── README.md
```

## 📄 Formato do Relatório CSV

O relatório CSV inclui as seguintes colunas:

| Coluna | Descrição |
|--------|-----------|
| `Model` | Nome do modelo testado |
| `Status` | `success` ou `failed` |
| `Error Message` | Mensagem de erro (se falhou) |
| `Load Time (ms)` | Tempo de carregamento do modelo |
| `Warmup Time (ms)` | Tempo do aquecimento |
| `Prompt 1-5 Time (ms)` | Tempos individuais de cada prompt |
| `Average Prompt Time (ms)` | Média dos 5 prompts |
| `Total Time (ms)` | Tempo total do benchmark |
| `Timestamp` | Data/hora da execução (ISO 8601) |

### Exemplo de arquivos gerados:
```
output/benchmark_2025-12-12T10-30-00.csv
output/benchmark_teste-noturno_2025-12-12T22-15-30.csv
```

## 🔧 Configuração

### Adicionar novos modelos

Edite `src/config/models.config.ts`:

```typescript
export const MODELS: BenchmarkConfig[] = [
  { model: 'llama2' },
  { model: 'mistral' },
  { model: 'codellama' },
  { model: 'seu-novo-modelo' },  // Adicione aqui
];
```

### Personalizar prompts

Edite `src/config/prompts.config.ts`:

```typescript
export const PROMPTS: PromptConfig = {
  warmup: 'Seu prompt de aquecimento',
  
  benchmarks: [
    'Prompt 1',
    'Prompt 2',
    'Prompt 3',
    'Prompt 4',
    'Prompt 5',
  ]
};
```

### Configurar endpoint do Ollama

Edite `.env`:

```env
OLLAMA_URL=http://seu-servidor:11434
```

## 📝 Logs

Os logs são salvos em dois arquivos:

- `logs/benchmark.log` - Todos os logs
- `logs/error.log` - Apenas erros

Logs também são exibidos no console com cores para melhor visualização.

### Níveis de log

Configure em `.env`:

```env
LOG_LEVEL=info    # Opções: error, warn, info, debug
```

## ⚠️ Tratamento de Erros

O sistema é resiliente a falhas:

- ✅ Se um modelo falhar, o benchmark **continua** com os próximos
- ✅ Falhas são marcadas no CSV com `status=failed`
- ✅ Mensagens de erro detalhadas são registradas
- ✅ O benchmark só para em caso de erro fatal (Ollama indisponível)

## 🛠️ Troubleshooting

### "Ollama service is not available"

Certifique-se de que o Ollama está rodando:
```bash
ollama serve
```

### "Failed to load model"

Verifique se o modelo está disponível:
```bash
ollama list
```

Baixe o modelo se necessário:
```bash
ollama pull llama2
```

### Timeout errors

Para modelos grandes, você pode precisar aumentar o timeout em `src/services/ollama.service.ts`:

```typescript
timeout: 300000, // 5 minutos (300000ms)
```

## 📈 Exemplo de Uso

```bash
$ npm run benchmark:dev

[2025-12-12 10:30:00] INFO: ╔════════════════════════════════════════════════════════════════════════════╗
[2025-12-12 10:30:00] INFO: ║                    OLLAMA MODEL BENCHMARK SYSTEM                           ║
[2025-12-12 10:30:00] INFO: ╚════════════════════════════════════════════════════════════════════════════╝
[2025-12-12 10:30:00] INFO: Ollama service initialized with URL: http://localhost:11434
[2025-12-12 10:30:00] INFO: Models to benchmark: llama2, mistral, codellama
[2025-12-12 10:30:00] INFO: Starting benchmark suite for 3 model(s)
[2025-12-12 10:30:00] INFO: Ollama service is healthy
[2025-12-12 10:30:00] INFO: ================================================================================
[2025-12-12 10:30:00] INFO: Starting benchmark for model: llama2
[2025-12-12 10:30:00] INFO: ================================================================================
[2025-12-12 10:30:00] INFO: Step 1/3: Loading model llama2...
[2025-12-12 10:30:15] INFO: ✓ Model loaded in 15234ms
[2025-12-12 10:30:15] INFO: Step 2/3: Running warm-up...
[2025-12-12 10:30:18] INFO: ✓ Warm-up completed in 2845ms
[2025-12-12 10:30:18] INFO: Step 3/3: Running benchmark prompts...
[2025-12-12 10:30:18] INFO:   → Executing prompt 1/5...
[2025-12-12 10:30:21] INFO:   ✓ Prompt 1 completed in 3120ms
...

✓ Benchmark completed successfully!
✓ Results saved to: /path/to/output/benchmark_2025-12-12T10-30-00.csv
```

## 📜 Licença

MIT

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir issues ou pull requests.

---

**Desenvolvido com ❤️ para benchmarking de modelos Ollama**
