// Query-builder adapter over a Neon (Postgres) client. Mirrors the small subset of the
// builder API that functions/app.mjs uses: select/insert/insertIfAbsent/update/delete,
// eq/gte/lte filters, order and limit.
export function createNeonDb(sql) {
  const IDENT = /^[a-z_][a-z0-9_]*$/;
  const ident = (name) => {
    if (typeof name !== 'string' || !IDENT.test(name)) throw new Error(`bad_identifier:${name}`);
    return `"${name}"`;
  };
  // Arrays are always JSON documents here (jsonb columns); there are no Postgres array columns.
  const param = (value) => (Array.isArray(value) ? JSON.stringify(value) : value);

  // timestamptz columns arrive as Date objects. The app was written against a REST client that
  // returns ISO strings, so normalize timestamps at this boundary before handing rows back.
  const normalizeRows = (data) => {
    if (!Array.isArray(data)) return data;
    return data.map((row) => {
      if (!row || typeof row !== 'object') return row;
      const out = {};
      for (const [key, value] of Object.entries(row)) {
        out[key] = value instanceof Date ? value.toISOString() : value;
      }
      return out;
    });
  };
  const run = async (text, params) => normalizeRows(await sql.query(text, params));

  function buildQuery(table) {
    const state = {
      table, columns: null, filters: [], orderBy: null, limitCount: null,
      mode: 'select', payload: null, conflict: null,
    };
    const builder = {
      // select() on a write only chooses the RETURNING columns; it must not change the operation.
      select(cols = '*') { state.columns = cols; return builder; },
      insert(values) { state.mode = 'insert'; state.payload = Array.isArray(values) ? values : [values]; return builder; },
      insertIfAbsent(values, options = {}) {
        state.mode = 'insert';
        state.payload = Array.isArray(values) ? values : [values];
        state.conflict = String(options.onConflict ?? '').split(',').map((c) => c.trim()).filter(Boolean);
        return builder;
      },
      update(values) { state.mode = 'update'; state.payload = values; return builder; },
      delete() { state.mode = 'delete'; return builder; },
      eq(column, value) { state.filters.push({ op: '=', column, value }); return builder; },
      gte(column, value) { state.filters.push({ op: '>=', column, value }); return builder; },
      lte(column, value) { state.filters.push({ op: '<=', column, value }); return builder; },
      order(column, { ascending = true } = {}) { state.orderBy = { column, ascending }; return builder; },
      limit(n) { state.limitCount = Number(n); return builder; },
      async then(resolve, reject) {
        try { resolve(await execute(state)); } catch (err) { reject(err); }
      },
    };
    return builder;
  }

  function selectList(columns) {
    if (!columns || columns === '*') return '*';
    return columns.split(',').map((c) => ident(c.trim())).join(', ');
  }

  async function execute(state) {
    const fullTable = `app.${ident(state.table)}`;
    const params = [];
    const where = state.filters.map((f) => {
      params.push(param(f.value));
      return `${ident(f.column)} ${f.op} $${params.length}`;
    });
    const whereSql = where.length ? ` WHERE ${where.join(' AND ')}` : '';
    const returning = ` RETURNING ${selectList(state.columns)}`;

    if (state.mode === 'select') {
      let text = `SELECT ${selectList(state.columns)} FROM ${fullTable}${whereSql}`;
      if (state.orderBy) text += ` ORDER BY ${ident(state.orderBy.column)} ${state.orderBy.ascending ? 'ASC' : 'DESC'}`;
      if (state.limitCount) text += ` LIMIT ${state.limitCount}`;
      return { data: await run(text, params), error: null };
    }
    if (state.mode === 'insert') {
      const list = state.payload || [];
      if (!list.length) return { data: [], error: null };
      const keys = Object.keys(list[0]);
      const tuples = list.map((row) => `(${keys.map((k) => { params.push(param(row[k])); return `$${params.length}`; }).join(', ')})`);
      const conflict = state.conflict
        ? ` ON CONFLICT (${state.conflict.map(ident).join(', ')}) DO NOTHING`
        : '';
      const text = `INSERT INTO ${fullTable} (${keys.map(ident).join(', ')}) VALUES ${tuples.join(', ')}${conflict}${returning}`;
      return { data: await run(text, params), error: null };
    }
    if (state.mode === 'update') {
      const entries = Object.entries(state.payload || {});
      const sets = entries.map(([k, v]) => { params.push(param(v)); return `${ident(k)} = $${params.length}`; });
      const text = `UPDATE ${fullTable} SET ${sets.join(', ')}${whereSql}${returning}`;
      return { data: await run(text, params), error: null };
    }
    if (state.mode === 'delete') {
      return { data: await run(`DELETE FROM ${fullTable}${whereSql}${returning}`, params), error: null };
    }
    return { data: [], error: null };
  }

  return { from: buildQuery };
}
