/* ATLAS offline research evidence. No network, account access or execution. */
import './beta-intelligence057.js';
const rules = globalThis.AtlasResearchRules;
const schema = 'atlas.research.evidence.v1';
const minBlock = 50;
const maxArchiveCount = 50;
const maxRows = 1000;
const maxEvents = 300;

export function evaluateChronology(archives, context) {
  if (!rules.validContext(context)) throw new Error('Contexto inválido');
  // Copy only the documented context fields; no account or arbitrary metadata.
  const c = { market: context.market, c: context.c, b: context.b };
  if (!Array.isArray(archives) || archives.length === 0 || archives.length > maxArchiveCount)
    throw new Error('Forneça de 1 a 50 arquivos de pesquisa Paper');
  for (const a of archives) {
    if (a?.schema !== 'atlas.operational.research.v1' ||
        typeof a.session !== 'string' || !a.session || a.session.length > 100 ||
        !Array.isArray(a.rows) || a.rows.length > maxRows ||
        !Array.isArray(a.events) || a.events.length > maxEvents ||
        (a.manualRows !== undefined && (!Array.isArray(a.manualRows) || a.manualRows.length > maxRows))) {
      throw new Error('Arquivo Paper incompatível ou acima dos limites');
    }
    const starts = new Set();
    for (const e of a.events) {
      if (!e || typeof e !== 'object' || typeof e.type !== 'string') throw new Error('Evento Paper inválido');
      if (e.type !== 'start') continue;
      if (!Number.isSafeInteger(e.runId) || e.runId <= 0 ||
          !Number.isSafeInteger(e.at) || e.at <= 0 || starts.has(e.runId)) {
        throw new Error('Eventos de início inválidos ou duplicados');
      }
      starts.add(e.runId);
    }
  }
  const { global, groups } = rules.collect(archives);
  const key = [c.market, c.c, c.b].join(' / ');
  const selected = groups.find(g => g.key === key);
  const rows = selected?.rows ?? [];
  const integrity = {
    archives: global.archives, invalid: global.invalid,
    duplicates: global.duplicates, conflicts: global.conflicts,
    gaps: global.gaps, missingStart: global.missingStart,
    manualExcluded: global.manualExcluded
  };
  const warnings = [
    'Análise retrospectiva de dados Paper; a divisão não comprova teste prospectivo.',
    'A referência supõe dígitos uniformes, não considera cotação, custos ou retorno financeiro.',
    'Intervalos de Wilson são descritivos e pressupõem observações independentes.'
  ];
  const result = {
    schema, mode: 'PAPER_OFFLINE', context: c,
    baseline: rules.baseline(c), integrity, sampleCount: rows.length,
    minimumPerBlock: minBlock, blocks: [], status: 'INSUFFICIENT_SAMPLE',
    warnings
  };
  if (['invalid','duplicates','conflicts','gaps','missingStart'].some(k => integrity[k] !== 0)) {
    return { ...result, status: 'INTEGRITY_REVIEW' };
  }
  // No shuffling, fitting, optimization or automatic selection.
  const split1 = Math.floor(rows.length / 2);
  const split2 = Math.floor(rows.length * 3 / 4);
  const segments = [rows.slice(0, split1), rows.slice(split1, split2), rows.slice(split2)];
  if (rows.length < 4 * minBlock || segments.some(s => s.length < minBlock)) return result;
  const labels = ['EARLY', 'MIDDLE', 'LATE'];
  const blocks = segments.map((s, i) => {
    const stats = rules.describe(s, c);
    return {
      phase: labels[i], samples: stats.n, wins: stats.k, losses: stats.loss,
      rate: stats.rate, wilson95: stats.ci, firstEpoch: s[0].epoch,
      lastEpoch: s.at(-1).epoch
    };
  });
  return { ...result, blocks, status: 'DESCRIPTIVE_ONLY' };
}
