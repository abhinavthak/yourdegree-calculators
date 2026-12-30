/* Pure calculation logic. No DOM here, so it can be tested in Node (npm test). */
(function (root) {
  const num = s => { const t = String(s ?? '').replace(/[,\s₹$]/g, ''); return t === '' || !/^-?\d*\.?\d*(e[+-]?\d+)?$/i.test(t) || !/\d/.test(t) ? NaN : Number(t); };
  const clean = x => Number(x.toPrecision(12));
  const fmt = (x, d) => {
    if (!isFinite(x)) return '';
    x = clean(x); const a = Math.abs(x);
    if (d === undefined && a && (a >= 1e15 || a < 1e-7)) return x.toExponential(4).replace(/\.?0+e/, 'e');
    return x.toLocaleString('en-IN', d === undefined ? { maximumSignificantDigits: a >= 1e8 ? 14 : 9 } : { maximumFractionDigits: d });
  };
  /* converted results: 7 significant digits is plenty to read, whole numbers stay whole */
  const out = x => { const a = Math.abs(x); return a && a < 1e6 && a >= 1e-7 ? fmt(Number(x.toPrecision(7))) : fmt(x); };
  const rs = x => '₹' + fmt(Math.round(x), 0);
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0 ? -a : a; };
  const plural = (n, w) => fmt(n) + ' ' + w + (n === 1 ? '' : 's');

  /* ---------- converters that are not a plain multiplier ---------- */
  const special = {
    decfrac: {
      ab(s) {
        const m = String(s).replace(/[,\s]/g, '').match(/^(-?)(\d*)\.?(\d*)$/); if (!m || !(m[2] + m[3])) return null;
        const den = 10n ** BigInt(m[3].length), n = BigInt(m[2] + m[3]), g = gcd(n, den) || 1n;
        const N = n / g, D = den / g, sg = m[1] && N ? '-' : '';
        return { v: `${sg}${N}/${D}`, note: D === 1n ? 'This is a whole number.' : N > D ? `As a mixed number: ${sg}${N / D} ${N % D}/${D}` : `${n}/${den} divided top and bottom by ${g}` };
      },
      ba(s) {
        const m = String(s).trim().match(/^(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/); if (!m) return null;
        if (!Number(m[4])) return { err: 'The bottom number can’t be 0.' };
        const v = (Number(m[2] || 0) + Number(m[3]) / Number(m[4])) * (m[1] ? -1 : 1);
        return { v: String(clean(v)), note: `${m[3]} ÷ ${m[4]}` };
      }
    },
    binhex: {
      ab(s) { s = String(s).replace(/\s/g, ''); if (!s) return null; if (!/^[01]+$/.test(s)) return { err: 'Binary uses only 0 and 1.' };
        const p = s.padStart(Math.ceil(s.length / 4) * 4, '0').match(/.{4}/g);
        return { v: BigInt('0b' + s).toString(16).toUpperCase(), note: p.length <= 6 ? p.map(x => `${x} = ${parseInt(x, 2).toString(16).toUpperCase()}`).join(',  ') : `Decimal: ${BigInt('0b' + s).toLocaleString('en-IN')}` }; },
      ba(s) { s = String(s).replace(/\s|^0x/gi, ''); if (!s) return null; if (!/^[0-9a-f]+$/i.test(s)) return { err: 'Hex uses only 0–9 and A–F.' };
        return { v: BigInt('0x' + s).toString(2), note: `Decimal: ${BigInt('0x' + s).toLocaleString('en-IN')}` }; }
    }
  };
  /* linear: b = a * mul / div */
  const linear = (mul, div, s, back) => { const x = num(s); if (isNaN(x)) return null; if (x < 0) return { err: 'Enter zero or a positive number.' }; return { x, y: clean(back ? x * div / mul : x * mul / div) }; };

  /* ---------- dates ---------- */
  const D = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3])) : null; };
  const addM = (d, n) => { const y = d.getUTCFullYear(), m = d.getUTCMonth() + n, last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), last))); };
  const days = (a, b) => Math.round((b - a) / 864e5);
  function age(from, to) {
    let m = (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + to.getUTCMonth() - from.getUTCMonth();
    if (addM(from, m) > to) m--;
    let k = Math.floor(m / 12) * 12; if (addM(from, k) < to) k += 12;
    return { y: Math.floor(m / 12), m: m % 12, d: days(addM(from, m), to), total: days(from, to), next: days(to, addM(from, k)) };
  }

  const need = (v, ...k) => k.some(x => v[x] === undefined || v[x] === '' || isNaN(num(v[x])));
  const band = (x, list) => list.find(b => x < b[0])[1];

  const compute = {
    'age-calculator'(v) {
      const a = D(v.dob), b = D(v.on); if (!a || !b) return { empty: 'Pick your date of birth to see your age.' };
      if (a > b) return { err: 'Date of birth is after the second date.' };
      const r = age(a, b);
      return { cap: 'Age', big: plural(r.y, 'year'), sub: `${plural(r.m, 'month')} and ${plural(r.d, 'day')}`, rows: [['Total days', fmt(r.total)], ['Total weeks', fmt(Math.floor(r.total / 7))], ['Total months', fmt(r.y * 12 + r.m)], ['Next birthday', r.next === 0 ? 'On this date' : 'in ' + plural(r.next, 'day')]] };
    },
    'cgpa-to-percentage-calculator'(v) {
      const rules = { '9.5': [10, x => x * 9.5, p => p / 9.5, '× 9.5'], '10': [10, x => x * 10, p => p / 10, '× 10'], '7.5': [10, x => Math.max(0, x * 10 - 7.5), p => (p + 7.5) / 10, '× 10 − 7.5'], '5': [5, x => x * 20, p => p / 20, '× 20'], '4': [4, x => x * 25, p => p / 25, '× 25'] };
      const [max, f, g, t] = rules[v.rule], rev = v.dir === 'p', x = num(v.score);
      if (isNaN(x)) return { empty: `Enter your ${rev ? 'percentage' : 'CGPA'}.` };
      const top = rev ? 100 : max; if (x < 0 || x > top) return { err: `Enter a number from 0 to ${top}.` };
      if (rev) { const c = g(x); return c > max ? { err: `This rule tops out at ${fmt(f(max), 2)}%, so ${fmt(x)}% has no matching CGPA.` } : { cap: `CGPA out of ${max}`, big: fmt(c, 2), rows: [['Rule used', `CGPA ${t}`], ['Percentage', fmt(x, 2) + '%']] }; }
      return { cap: 'Percentage', big: fmt(f(x), 2) + '%', rows: [['Working', `${fmt(x)} ${t}`], ['Highest possible with this rule', fmt(f(max), 2) + '%']] };
    },
    'gpa-to-percentage-calculator'(v) {
      const s = num(v.scale), x = num(v.score); if (isNaN(x)) return { empty: 'Enter your GPA.' };
      if (x < 0 || x > s) return { err: `Enter a GPA from 0 to ${s}.` };
      return { cap: 'Percentage', big: fmt(x / s * 100, 2) + '%', rows: [['Working', `${fmt(x)} ÷ ${s} × 100`], ['On a 10-point scale', fmt(x / s * 10, 2)], ['On a 4-point scale', fmt(x / s * 4, 2)]] };
    },
    'sgpa-to-percentage-calculator'(v) {
      const a = (v.sems || []).map(r => num(r[0])).filter(x => !isNaN(x)); if (!a.length) return { empty: 'Enter the SGPA for at least one semester.' };
      if (a.some(x => x < 0 || x > 10)) return { err: 'Each SGPA must be from 0 to 10.' };
      const c = a.reduce((x, y) => x + y, 0) / a.length, f = { '7.5': [x => Math.max(0, x * 10 - 7.5), '× 10 − 7.5'], '10': [x => x * 10, '× 10'], '9.5': [x => x * 9.5, '× 9.5'] }[v.rule];
      return { cap: 'Percentage', big: fmt(f[0](c), 2) + '%', rows: [['Semesters counted', fmt(a.length)], ['Average SGPA (CGPA)', fmt(c, 2)], ['Working', `${fmt(c, 2)} ${f[1]}`]], note: a.length > 1 ? 'This is a simple average. If your semesters carry different credits, your official CGPA can differ slightly.' : '' };
    },
    'percentage-calculator-online'(v) {
      if (need(v, 'a', 'b')) return { empty: 'Fill in both numbers.' };
      const a = num(v.a), b = num(v.b);
      if (v.mode === 'of') return { cap: `${fmt(a)}% of ${fmt(b)}`, big: fmt(a * b / 100, 4), rows: [['Working', `${fmt(a)} ÷ 100 × ${fmt(b)}`], ['Value plus this percentage', fmt(b + a * b / 100, 4)], ['Value minus this percentage', fmt(b - a * b / 100, 4)]] };
      if (b === 0) return { err: v.mode === 'is' ? 'The total can’t be 0.' : 'The starting value can’t be 0.' };
      if (v.mode === 'is') return { cap: 'Percentage', big: fmt(a / b * 100, 2) + '%', rows: [['Working', `${fmt(a)} ÷ ${fmt(b)} × 100`], ['Left over', fmt(b - a, 4)]] };
      const c = (a - b) / Math.abs(b) * 100;
      return { cap: c < 0 ? 'Decrease' : 'Increase', big: fmt(Math.abs(c), 2) + '%', rows: [['Difference', fmt(a - b, 4)], ['Working', `(${fmt(a)} − ${fmt(b)}) ÷ ${fmt(Math.abs(b))} × 100`]] };
    },
    'cuet-score-calculator'(v) {
      const s = v.exam === 'ug' ? { q: 50, r: 5, n: 'CUET UG' } : { q: 75, r: 4, n: 'CUET PG' }, c = num(v.right), w = num(v.wrong || 0);
      if (isNaN(c)) return { empty: 'Enter how many answers you got right.' };
      if ([c, w].some(x => x < 0 || !Number.isInteger(x))) return { err: 'Use whole numbers, zero or more.' };
      if (c + w > s.q) return { err: `${s.n} has ${s.q} questions. Right and wrong answers add up to ${c + w}.` };
      const t = c * s.r - w, max = s.q * s.r;
      return { cap: `Raw score out of ${max}`, big: fmt(t), bar: [['Right', c, '#1a202c'], ['Wrong', w, '#c22424'], ['Skipped', s.q - c - w, '#d5d7dc']], rows: [['Marks from right answers', `+${fmt(c * s.r)}`], ['Marks lost', w ? `−${fmt(w)}` : '0'], ['Accuracy', c + w ? fmt(c / (c + w) * 100, 1) + '%' : '–'], ['Share of total marks', fmt(t / max * 100, 1) + '%']], note: 'NTA reports normalised scores and percentiles, which can differ from raw marks.' };
    },
    'cuet-pg-college-predictor'(v) {
      const s = num(v.score); if (isNaN(s)) return { empty: 'Enter your score and at least one cut-off.' };
      if (s < -75 || s > 300) return { err: 'CUET PG scores run from −75 to 300.' };
      const l = (v.cuts || []).map(r => [String(r[0] || '').trim() || 'College', num(r[1])]).filter(r => !isNaN(r[1]));
      if (!l.length) return { empty: 'Add last year’s cut-off for at least one college.' };
      if (l.some(r => r[1] < 0 || r[1] > 300)) return { err: 'Each cut-off must be from 0 to 300.' };
      const tag = d => d >= 15 ? ['Safer', 'ok'] : d >= 0 ? ['Close', 'mid'] : d >= -15 ? ['Borderline', 'mid'] : ['Reach', 'low'];
      const n = l.filter(r => s >= r[1]).length;
      return { cap: 'At or above last year’s cut-off', big: `${n} of ${l.length}`, list: l.sort((a, b) => a[1] - b[1]).map(([name, c]) => ({ name, sub: `Cut-off ${fmt(c)} · you are ${s === c ? 'level' : fmt(Math.abs(s - c)) + (s > c ? ' above' : ' below')}`, tag: tag(s - c) })), note: 'Safer is 15 or more marks above, Borderline is up to 15 below. Cut-offs move every year, so treat this as a guide.' };
    },
    'calculators-for-fractions'(v) {
      const p = [...(v.f1 || []), ...(v.f2 || [])].map(num); if (p.length < 4 || p.some(isNaN)) return { empty: 'Fill in both fractions.' };
      if (p.some(x => !Number.isSafeInteger(x))) return { err: 'Use whole numbers.' };
      const [a, b, c, d] = p.map(BigInt); if (!b || !d) return { err: 'The bottom number of a fraction can’t be 0.' };
      if (v.op === '÷' && !c) return { err: 'You can’t divide by zero.' };
      let [n, m] = { '+': [a * d + c * b, b * d], '−': [a * d - c * b, b * d], '×': [a * c, b * d], '÷': [a * d, b * c] }[v.op];
      const raw = `${n}/${m}`; if (m < 0n) { n = -n; m = -m; } const g = gcd(n, m) || 1n; n /= g; m /= g;
      const abs = n < 0n ? -n : n, rows = [['Before simplifying', raw], ['Decimal', fmt(Number(n) / Number(m), 6)]];
      if (m !== 1n && abs > m) rows.unshift(['Mixed number', `${n < 0n ? '−' : ''}${abs / m} ${abs % m}/${m}`]);
      return { cap: 'Answer', big: m === 1n ? String(n) : `${n}/${m}`, rows };
    },
    'bmi-calculator'(v) {
      if (need(v, 'h', 'w')) return { empty: 'Enter your height and weight.' };
      const h = num(v.h), w = num(v.w); if (h < 50 || h > 272) return { err: 'Enter height in centimetres, from 50 to 272.' }; if (w < 10 || w > 650) return { err: 'Enter weight in kilograms, from 10 to 650.' };
      const b = w / (h / 100) ** 2, c = v.std === 'in' ? [18.5, 23, 25] : [18.5, 25, 30], m = (h / 100) ** 2;
      return { cap: 'Body mass index', big: fmt(b, 1), sub: band(b, [[c[0], 'Underweight'], [c[1], 'Healthy range'], [c[2], 'Overweight'], [Infinity, 'Obese']]), scale: { min: 14, max: 36, at: b, cuts: c, names: ['Under', 'Healthy', 'Over', 'Obese'] }, rows: [['Healthy weight for your height', `${fmt(c[0] * m, 1)} to ${fmt(c[1] * m - .05, 1)} kg`]], note: 'For adults only. BMI doesn’t separate muscle from fat, so ask a doctor before acting on it.' };
    },
    'volume-of-cuboid-calculator'(v) {
      if (need(v, 'l', 'w', 'h')) return { empty: 'Enter length, width and height.' };
      const [l, w, h] = [v.l, v.w, v.h].map(num); if ([l, w, h].some(x => x <= 0)) return { err: 'Each side must be more than 0.' };
      const u = v.unit, V = l * w * h, L = { cm: 1e-3, m: 1e3, in: .016387064, ft: 28.316846592 }[u];
      return { cap: 'Volume', big: `${fmt(V)} ${u}³`, rows: [['Working', `${fmt(l)} × ${fmt(w)} × ${fmt(h)}`], ['Capacity', `${fmt(V * L)} litres`], ['Surface area', `${fmt(2 * (l * w + w * h + l * h))} ${u}²`], ['Longest diagonal', `${fmt(Math.hypot(l, w, h), 4)} ${u}`]] };
    },
    'cat-percentile-calculator'(v) {
      if (v.mode === 'rank') {
        if (need(v, 'rank', 'n')) return { empty: 'Enter a rank and the number of test takers.' };
        const r = num(v.rank), n = num(v.n); if (r < 1 || n < 1 || r > n) return { err: 'Rank must be between 1 and the number of test takers.' };
        return { cap: 'Percentile', big: fmt(Math.floor((n - r) / n * 1e4 + 1e-6) / 100, 2), rows: [['Test takers behind you', fmt(n - r)], ['Working', `(${fmt(n)} − ${fmt(r)}) ÷ ${fmt(n)} × 100`]] };
      }
      const l = String(v.list || '').split(/[\s,;]+/).filter(Boolean).map(num), x = num(v.score);
      if (!l.length || isNaN(x)) return { empty: 'Paste a list of scores, then enter yours.' }; if (l.some(isNaN)) return { err: 'The list has something that isn’t a number.' };
      const lo = l.filter(y => y < x).length, eq = l.filter(y => y === x).length;
      return { cap: 'Percentile in this group', big: fmt((lo + eq / 2) / l.length * 100, 2), rows: [['Scores in the list', fmt(l.length)], ['Below yours', fmt(lo)], ['Same as yours', fmt(eq)]], note: 'This ranks you only against the scores you pasted, such as a mock test batch.' };
    },
    'online-university-roi-calculator'(v) {
      if (need(v, 'fee', 'after')) return { empty: 'Pick a program, then enter the salary you expect after it.' };
      const f = num(v.fee), n = num(v.now || 0), a = num(v.after), y = num(v.years); if (f <= 0) return { err: 'The fee must be more than 0.' }; if (n < 0 || a < 0 || isNaN(n)) return { err: 'Salaries can’t be negative.' };
      const g = a - n, t = g * y, roi = (t - f) / f * 100;
      return { cap: `Return over ${plural(y, 'year')}`, big: fmt(roi, 0) + '%', rows: [['Extra earnings per year', rs(g)], [`Extra earnings over ${plural(y, 'year')}`, rs(t)], ['Program fee', rs(f)], ['Net gain', rs(t - f)], ['Fee recovered in', g > 0 ? plural(Math.ceil(f / g * 12), 'month') : 'Not recovered']], note: 'Before tax, and based on the salaries you entered. A degree doesn’t guarantee a raise.' };
    },
    'education-loan-emi-calculator'(v) {
      const P = num(v.p), r = num(v.r), n = num(v.n), m = num(v.m || 0); if ([P, r, n, m].some(isNaN) || P <= 0 || n <= 0) return { empty: 'Enter the loan amount, interest rate and tenure.' };
      if (r < 0 || r > 50) return { err: 'Enter an interest rate from 0 to 50.' };
      const i = r / 1200, st = P * i * m, B = P + st, e = i ? B * i * (1 + i) ** n / ((1 + i) ** n - 1) : B / n, tot = e * n;
      return { cap: 'Monthly EMI', big: rs(e), bar: [['Loan amount', P, '#1a202c', rs(P)], ['Interest', tot - P, '#c22424', rs(tot - P)]], rows: [['Total you repay', rs(tot)], ['Total interest', rs(tot - P)], ...(m ? [['Interest added before EMIs start', rs(st)]] : [])] };
    },
    'how-to-calculate-roi-calculator'(v) {
      if (need(v, 'cost', 'ret')) return { empty: 'Enter what you put in and what you got back.' };
      const c = num(v.cost), t = num(v.ret), y = num(v.years); if (c <= 0) return { err: 'The amount invested must be more than 0.' }; if (t < 0) return { err: 'The amount returned can’t be negative.' };
      const rows = [[t >= c ? 'Net gain' : 'Net loss', rs(Math.abs(t - c))], ['Working', `(${fmt(t)} − ${fmt(c)}) ÷ ${fmt(c)} × 100`]]; if (y > 0) rows.push(['Average per year, compounded', fmt(((t / c) ** (1 / y) - 1) * 100, 2) + '%']);
      return { cap: 'Return on investment', big: fmt((t - c) / c * 100, 2) + '%', rows };
    }
  };
  const api = { num, fmt, out, clean, linear, special, compute, age, D };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.YDCalc = api;
})(this);
