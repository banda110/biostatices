/**
 * RDX-0 Biostatistics & Hypothesis Testing Computational Engine
 */

const StatsEngine = {

  // ==========================================
  // Core Mathematical Helpers & Approximations
  // ==========================================

  /**
   * Log Gamma function approximation (Lanczos method)
   */
  logGamma(x) {
    let tmp = (x - 0.5) * Math.log(x + 4.5) - (x + 4.5);
    let ser = 1.000000000190015
      + 76.18009172947146 / (x + 1)
      - 86.50532032941677 / (x + 2)
      + 24.01409824083091 / (x + 3)
      - 1.231739572450155 / (x + 4)
      + 0.1208650973866179e-2 / (x + 5)
      - 0.5395239384953e-5 / (x + 6);
    return tmp + Math.log(2.5066282746310005 * ser);
  },

  /**
   * Continued fraction for Incomplete Beta function
   */
  betaCF(a, b, x) {
    const max_iter = 100;
    const eps = 3e-7;
    let am = 1, bm = 1, az = 1;
    let qab = a + b;
    let qap = a + 1;
    let qam = a - 1;
    let bz = 1 - qab * x / qap;

    for (let m = 1; m <= max_iter; m++) {
      let tem = 2 * m;
      let d = m * (b - m) * x / ((qam + tem) * (a + tem));
      let ap = az + d * am;
      let bp = bz + d * bm;
      d = -(a + m) * (qab + m) * x / ((a + tem) * (qap + tem));
      let app = ap + d * az;
      let bpp = bp + d * bz;

      am = ap / bpp;
      bm = bp / bpp;
      az = app / bpp;
      bz = bpp / bpp;

      if (Math.abs(app - az) < eps * Math.abs(az)) break;
    }
    return az;
  },

  /**
   * Regularized Incomplete Beta function I_x(a, b)
   */
  betaInc(a, b, x) {
    if (x < 0 || x > 1) return NaN;
    if (x === 0) return 0;
    if (x === 1) return 1;

    let bt = Math.exp(
      this.logGamma(a + b) - this.logGamma(a) - this.logGamma(b) +
      a * Math.log(x) + b * Math.log(1 - x)
    );

    if (x < (a + 1) / (a + b + 2)) {
      return bt * this.betaCF(a, b, x) / a;
    } else {
      return 1 - bt * this.betaCF(b, a, 1 - x) / b;
    }
  },

  /**
   * Two-tailed Student's T distribution p-value
   */
  studentTPValue(t, df) {
    t = Math.abs(t);
    if (df <= 0) return 1.0;
    let x = df / (df + t * t);
    return this.betaInc(df / 2, 0.5, x);
  },

  /**
   * Critical T-Value using highly precise binary search convergence
   */
  getCriticalT(alpha, df) {
    if (df <= 0) return 0;
    let low = 0, high = 100;
    for (let i = 0; i < 50; i++) {
      let mid = (low + high) / 2;
      let p = this.studentTPValue(mid, df);
      if (p < alpha) {
        high = mid;
      } else {
        low = mid;
      }
    }
    return (low + high) / 2;
  },

  // ==========================================
  // Computational Metric Modules
  // ==========================================

  /**
   * Compute full descriptive statistics payload
   * @param {number[]} values
   */
  computeDescriptive(values) {
    const n = values.length;
    if (n === 0) return null;

    // 1. Mean
    const sum = values.reduce((a, b) => a + b, 0);
    const mean = sum / n;

    // 2. Median
    const sorted = [...values].sort((a, b) => a - b);
    let median;
    if (n % 2 === 0) {
      median = (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    } else {
      median = sorted[Math.floor(n / 2)];
    }

    // 3. Variance & Standard Deviation
    let variance = 0;
    let sd = 0;
    let se = 0;
    let cv = 0;

    if (n > 1) {
      const sumSqDiff = values.reduce((acc, x) => acc + Math.pow(x - mean, 2), 0);
      variance = sumSqDiff / (n - 1);
      sd = Math.sqrt(variance);
      se = sd / Math.sqrt(n);
      cv = mean !== 0 ? (sd / mean) * 100 : 0;
    }

    return {
      n,
      mean,
      median,
      variance,
      sd,
      se,
      cv
    };
  },

  /**
   * One-Sample T-Test
   * @param {number[]} values - Sample observations
   * @param {number} mu0 - Hypothesized population mean
   * @param {number} alpha - Significance level
   */
  runOneSampleTTest(values, mu0, alpha = 0.05) {
    const desc = this.computeDescriptive(values);
    if (!desc || desc.n < 2) return null;

    const tStat = (desc.mean - mu0) / desc.se;
    const df = desc.n - 1;
    const pValue = this.studentTPValue(tStat, df);
    const critValue = this.getCriticalT(alpha, df);
    const reject = pValue < alpha;

    return {
      testMode: 'one-sample',
      n: desc.n,
      mean: desc.mean,
      sd: desc.sd,
      se: desc.se,
      variance: desc.variance,
      tStat,
      df,
      pValue,
      critValue,
      alpha,
      reject,
      mu0
    };
  },

  /**
   * Independent Samples T-Test (Supports Equal and Unequal Variance Welch)
   * @param {number[]} groupA
   * @param {number[]} groupB
   * @param {boolean} equalVar - Assume homoscedasticity
   * @param {number} alpha
   */
  runIndependentTTest(groupA, groupB, equalVar = true, alpha = 0.05) {
    const descA = this.computeDescriptive(groupA);
    const descB = this.computeDescriptive(groupB);

    if (!descA || descA.n < 2 || !descB || descB.n < 2) return null;

    const n1 = descA.n;
    const n2 = descB.n;
    const m1 = descA.mean;
    const m2 = descB.mean;
    const s1Sq = descA.variance;
    const s2Sq = descB.variance;

    let tStat = 0;
    let df = 0;
    let pooledVar = 0;

    if (equalVar) {
      // Homoscedastic T-Test
      pooledVar = ((n1 - 1) * s1Sq + (n2 - 1) * s2Sq) / (n1 + n2 - 2);
      const pooledSE = Math.sqrt(pooledVar * (1 / n1 + 1 / n2));
      tStat = (m1 - m2) / pooledSE;
      df = n1 + n2 - 2;
    } else {
      // Heteroscedastic Welch T-Test
      const welchSE = Math.sqrt(s1Sq / n1 + s2Sq / n2);
      tStat = (m1 - m2) / welchSE;

      const num = Math.pow(s1Sq / n1 + s2Sq / n2, 2);
      const den = Math.pow(s1Sq / n1, 2) / (n1 - 1) + Math.pow(s2Sq / n2, 2) / (n2 - 1);
      df = num / den;
    }

    const pValue = this.studentTPValue(tStat, df);
    const critValue = this.getCriticalT(alpha, df);
    const reject = pValue < alpha;

    return {
      testMode: 'independent',
      groupA: descA,
      groupB: descB,
      tStat,
      df,
      pValue,
      critValue,
      alpha,
      reject,
      equalVar,
      pooledVar
    };
  },

  /**
   * Paired Samples T-Test
   * @param {number[]} groupA - Pre observations
   * @param {number[]} groupB - Post observations
   * @param {number} alpha
   */
  runPairedTTest(groupA, groupB, alpha = 0.05) {
    if (groupA.length !== groupB.length || groupA.length < 2) return null;

    const diffs = groupA.map((val, idx) => val - groupB[idx]);
    const descDiff = this.computeDescriptive(diffs);

    const descA = this.computeDescriptive(groupA);
    const descB = this.computeDescriptive(groupB);

    const tStat = descDiff.mean / descDiff.se;
    const df = diffs.length - 1;
    const pValue = this.studentTPValue(tStat, df);
    const critValue = this.getCriticalT(alpha, df);
    const reject = pValue < alpha;

    return {
      testMode: 'paired',
      groupA: descA,
      groupB: descB,
      diff: descDiff,
      tStat,
      df,
      pValue,
      critValue,
      alpha,
      reject
    };
  }
};
