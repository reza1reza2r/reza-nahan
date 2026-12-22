// @ts-nocheck
import { state, SYSTEM_DEFAULTS, CACHE_TTL_CONFIG, CACHE_TTL_USAGE, CACHE_TTL_BACKUP_IP, NAHAN_RUNNER_LEASE_TTL_MS } from "./config.js";
const _0x_key = 79;
const _0x_tbl = ["BgEZEw8I", "Jy8+", "PzwoPCo4LA==", "KTsjLz8jJiY=", "PTsj", "DBwIDR8PaRwGBAkKbgQKawQGHGcDHQYdGR9rIT8XNDIqPSttZCAvMGgTAx0bbh0eAgcIGh5mDgoXYWw9KyU9ImYRChYZZQ==", "Liop", "BgEZEw8IFgEJDxEGDwEFEQ8N", "PSs+OSc+Og==", "LiIh", "LScjKA==", "HAsBCQgeaT4mKjAqbgseBAdpIzEZNjshPylrHQENFQNlJCs0bHZqdg==", "IysjKz8i", "OS8hOS4=", "BgAeCRkeaQEJEgpvJTsTOD4mOiJmbSQrNGBrPCgkMiNsbxgMAB4PGmhveWlvcWRsBARpCwgIAwMHDhhjISwxbmYBAG4YHA8LHQ1nFQAbbjstJz8sdSI+JiM7KSkvZD8pKzMg", "PDc+EyglJy4uIQ==", "PDc+DyQkLyEgBSQsJigYIics", "PDc+Ez45KC8i", "PDc+GTgrLi0EJyYnKxklJi8=", "LS8uJz46FiE3", "LS8uJz46ADgEJyYnKxklJi8=", "K39gOSUrPykuKiQtIig=", "IS8lLSVnOy0rJzw=", "IS8lLSUVJSckLX8=", "IS8lLSUVOz0pKCA9ESEtOD4W", "JSEv", "ISE6", "Gh4JDR8PaSMxGTY7IT8paxkMHGcwJCM7KHF0ah4AAhQAbyUoNXZ1aQkJAmUMDx4YYzwoJDIjZQ4dbQUFHgwPAhRsc3E=", "Iis5LQ==", "LCYsIiwvOg==", "IyEuJwAvMA==", "OiA5JSc=", "PC0lKS8/JS0MIzw=", "BgAeCRkeaQcVZgwIAAIeDmoABhMJZSQ4Ej8/JTstby0gNmI7LSc/LGFnEAQDGwgfY3Vld24=", "KSc/Pz8=", "HAsBCQgeaT4mKjAqbgseBAdpIzEZNjshPylrHQENFQNlJCs0cXQ=", "BgAeCRkeaQEJEgpvJTsTOD4mOiJuLio3YToqJjwtbmYTDgIYCRhidmR4b2UAAG0PBAQPBA4FEWclKDViag0HZxMVCw8ZCWsZDBxnMCQjOyhxLjIqJDIiICtgOy0nPyw=", "Gh4JDR8PaSMxGTY7IT8paxkMHGcwJCM7KHF0ah4AAhQAbyUoNXZ1aQkJAmU5LyE5Lnd2", "CwsBCR8PaQ4VCQhvJTsTOD4mOiJmEgcLHwlrISwxenllDgAJbD0rJT0ie3o=", "PCIsOi4EJiwiNQ==", "OzwkIQ==", "IycjJy4uGSkpIyk8", "KSchOC44", "Ii89", "PD4hJT8=", "FBI/ECVmchVs", "", "PDcjLwo6IAMiPw==", "KSE/CSopIQ==", "OyEBIzwvOwsmNSA=", "PyE9", "PSs9ICopLA==", "ERUsYTELZBIabX8TYRFj", "YA==", "Dw==", "dQ==", "PCEgKQ==", "Ojwh", "Pzs+JA==", "Lj4kBy4z", "ICwnKSg+", "KScjLScmMA==", "LC85LyM=", "OyYoIg==", "PDc+DyQkLyEg", "Py8/Py4=", "PDo/JSUtIC4+", "OC8kOB4kPSEr", "PDc+GTgrLi0EJyYnKw==", "Oj0oPjg=", "PSs+Iyc8LA==", "LS8uJz46ADgEJyYnKw==", "LDs+OCQnGy0rJzw=", "HQsBDRIVABg=", "OyEEHwQZPTouKCI=", "PDc+EyclLjs=", "OiA+JCIsPQ==", "Oz0=", "Ozc9KQ==", "Kys5LSIm", "PCIkLy4=", "Iis5JCQu", "HwEeGA==", "JT0iIg==", "PDsuLy45Og==", "PDosOD45", "IyEqPw==", "AAU="];
const _0x_cache = new Map();
function func_dec(idx) {
  let val = _0x_cache.get(idx);
  if (val !== undefined) return val;
  const bin = atob(_0x_tbl[idx]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i) ^ (_0x_key ^ i % 11);
  }
  val = new TextDecoder().decode(bytes);
  _0x_cache.set(idx, val);
  return val;
}
const var_a = new WeakSet();
async function func_a(var_e) {
  try {
    if (!var_e || !var_e[func_dec(0)]) return;
    let var_f = null;
    try {
      var_f = var_e[func_dec(0)];
    } catch (var_g) {
      return;
    }
    if (!var_f || var_a[func_dec(1)](var_f)) return;
    try {
      if (typeof var_f[func_dec(2)] === func_dec(3)) {
        await var_f[func_dec(2)](func_dec(5))[func_dec(4)]();
      }
    } catch (var_h) {}
    try {
      var_a[func_dec(6)](var_f);
    } catch (var_i) {}
    try {
      var_e[func_dec(7)] = true;
    } catch (var_j) {}
  } catch (var_k) {}
}
export { func_a as d1Init };
async function func_b(var_l, var_m) {
  if (!var_l || !var_l[func_dec(0)]) return null;
  await func_a(var_l);
  try {
    const {
      [func_dec(8)]: var_n
    } = await var_l[func_dec(0)][func_dec(2)](func_dec(11))[func_dec(10)](var_m)[func_dec(9)]();
    if (var_n && var_n[func_dec(12)] > 0) return var_n[0][func_dec(13)];
  } catch (var_o) {}
  return null;
}
export { func_b as d1Get };
async function func_c(var_p, var_q, var_r) {
  if (!var_p || !var_p[func_dec(0)]) return;
  await func_a(var_p);
  try {
    await var_p[func_dec(0)][func_dec(2)](func_dec(14))[func_dec(10)](var_q, var_r)[func_dec(4)]();
  } catch (var_s) {}
}
export { func_c as d1Put };
async function func_d(var_t, var_u, var_v) {
  await func_c(var_t, var_u, var_v);
  if (var_u === func_dec(15)) state[func_dec(16)] = 0;else if (var_u === func_dec(17)) state[func_dec(18)] = 0;else if (var_u === func_dec(19)) state[func_dec(20)] = 0;
}
export { func_d as cachedD1Put };
async function func_e(var_w, var_x, var_y) {
  if (!var_w || !var_w[func_dec(0)]) throw new Error(func_dec(21));
  await func_a(var_w);
  await var_w[func_dec(0)][func_dec(2)](func_dec(14))[func_dec(10)](var_x, var_y)[func_dec(4)]();
}
export { func_e as d1PutStrict };
async function func_f(var_z, var_aa, var_ab, var_ac = func_dec(22)) {
  const var_ad = func_dec(23) + String(var_ac || func_dec(22));
  const var_ae = func_dec(24) + String(var_aa || func_dec(25));
  let var_af = null;
  try {
    if (!var_z || !var_z[func_dec(0)]) return null;
    const var_ag = Date[func_dec(26)]();
    const var_ah = var_ag + NAHAN_RUNNER_LEASE_TTL_MS;
    try {
      const var_aj = await var_z[func_dec(0)][func_dec(2)](func_dec(27))[func_dec(10)](String(var_ah), var_ad, var_ag)[func_dec(4)]();
      if (var_aj && var_aj[func_dec(28)] && var_aj[func_dec(28)][func_dec(29)] > 0) var_af = {
        [func_dec(30)]: var_ad,
        [func_dec(31)]: var_ah,
        [func_dec(32)]: var_ae
      };
    } catch (var_ak) {}
    if (!var_af) {
      try {
        const var_al = await var_z[func_dec(0)][func_dec(2)](func_dec(33))[func_dec(10)](var_ad, String(var_ah))[func_dec(4)]();
        if (var_al && var_al[func_dec(28)] && var_al[func_dec(28)][func_dec(29)] > 0) var_af = {
          [func_dec(30)]: var_ad,
          [func_dec(31)]: var_ah,
          [func_dec(32)]: var_ae
        };
      } catch (var_am) {}
    }
    if (!var_af) return null;
    let var_ai = 0;
    try {
      const var_an = await var_z[func_dec(0)][func_dec(2)](func_dec(35))[func_dec(10)](var_ae)[func_dec(34)]();
      var_ai = Number(var_an && var_an[func_dec(13)] || 0) || 0;
    } catch (var_ao) {}
    if (var_ab > 0 && var_ag - var_ai < var_ab) {
      await func_h(var_z, var_af);
      return null;
    }
    try {
      await var_z[func_dec(0)][func_dec(2)](func_dec(36))[func_dec(10)](var_ae, String(var_ag))[func_dec(4)]();
    } catch (var_ap) {
      await func_h(var_z, var_af);
      return null;
    }
    return var_af;
  } catch (var_aq) {
    try {
      if (var_af) await func_h(var_z, var_af);
    } catch (var_ar) {}
    return null;
  }
}
export { func_f as acquireNahanRunnerLock };
async function func_g(var_as, var_at) {
  try {
    if (!var_at || !var_as || !var_as[func_dec(0)]) return false;
    const var_au = Date[func_dec(26)]() + NAHAN_RUNNER_LEASE_TTL_MS;
    const var_av = await var_as[func_dec(0)][func_dec(2)](func_dec(37))[func_dec(10)](String(var_au), var_at[func_dec(30)], String(var_at[func_dec(31)]))[func_dec(4)]();
    if (var_av && var_av[func_dec(28)] && var_av[func_dec(28)][func_dec(29)] > 0) {
      var_at[func_dec(31)] = var_au;
      return true;
    }
  } catch (var_aw) {}
  return false;
}
export { func_g as refreshNahanRunnerLease };
async function func_h(var_ax, var_ay) {
  try {
    if (var_ay && var_ax && var_ax[func_dec(0)]) {
      await var_ax[func_dec(0)][func_dec(2)](func_dec(38))[func_dec(10)](var_ay[func_dec(30)], String(var_ay[func_dec(31)]))[func_dec(4)]();
    }
  } catch (var_az) {}
}
export { func_h as releaseNahanRunnerLock };
function func_i(var_ba) {
  let var_bb = false;
  if (var_ba && var_ba[func_dec(39)] && var_ba[func_dec(39)][func_dec(40)]()[func_dec(12)] > 0) {
    if (!var_ba[func_dec(41)]) var_ba[func_dec(41)] = [];
    let var_bc = var_ba[func_dec(39)][func_dec(44)](new RegExp(func_dec(45), func_dec(46)))[func_dec(43)](var_be => var_be[func_dec(40)]())[func_dec(42)](Boolean);
    let var_bd = var_ba[func_dec(47)] || func_dec(46);
    var_bc[func_dec(48)](var_bf => {
      let var_bg = var_bf[func_dec(51)](new RegExp(func_dec(52), func_dec(46)), func_dec(46))[func_dec(44)](func_dec(53))[0][func_dec(44)](func_dec(54))[func_dec(50)]()[func_dec(44)](func_dec(55))[0][func_dec(49)]();
      let var_bh = var_ba[func_dec(41)][func_dec(56)](var_bi => {
        if (!var_bi || !var_bi[func_dec(57)]) return false;
        let var_bj = var_bi[func_dec(57)][func_dec(51)](new RegExp(func_dec(52), func_dec(46)), func_dec(46))[func_dec(44)](func_dec(53))[0][func_dec(44)](func_dec(54))[func_dec(50)]()[func_dec(44)](func_dec(55))[0][func_dec(49)]();
        return var_bj === var_bg;
      });
      if (!var_bh) {
        var_ba[func_dec(41)][func_dec(58)]({
          [func_dec(57)]: var_bf,
          [func_dec(59)]: var_bd
        });
        var_bb = true;
      }
    });
    var_ba[func_dec(39)] = func_dec(46);
    var_bb = true;
  }
  return var_bb;
}
export { func_i as migrateSlaveNodesToLinkedPanels };
let var_b = null;
let var_c = null;
let var_d = null;
async function func_j(var_bk, var_bl = null) {
  if (!var_bk || typeof var_bk !== func_dec(60)) var_bk = {};
  const var_bm = Date[func_dec(26)]();
  if (var_bk[func_dec(0)]) {
    if (var_bm - state[func_dec(16)] > CACHE_TTL_CONFIG) {
      if (!var_b) {
        var_b = func_b(var_bk, func_dec(15))[func_dec(63)](var_bn => {
          state[func_dec(64)] = {
            ...SYSTEM_DEFAULTS,
            ...(var_bn ? JSON[func_dec(65)](var_bn) : null)
          };
          state[func_dec(16)] = Date[func_dec(26)]();
          if (func_i(state[func_dec(64)])) {
            const var_bo = func_d(var_bk, func_dec(15), JSON[func_dec(66)](state[func_dec(64)]));
            if (var_bl && typeof var_bl[func_dec(67)] === func_dec(3)) {
              var_bl[func_dec(67)](var_bo[func_dec(62)](() => {}));
            } else {
              var_bo[func_dec(62)](() => {});
            }
          }
        })[func_dec(62)](() => {
          state[func_dec(64)] = {
            ...SYSTEM_DEFAULTS
          };
          state[func_dec(16)] = Date[func_dec(26)]();
        })[func_dec(61)](() => {
          var_b = null;
        });
      }
      await var_b;
    }
    if (var_bm - state[func_dec(18)] > CACHE_TTL_USAGE) {
      if (!var_c) {
        var_c = func_b(var_bk, func_dec(17))[func_dec(63)](var_bp => {
          if (var_bp) state[func_dec(68)] = JSON[func_dec(65)](var_bp);else state[func_dec(68)] = {
            [func_dec(69)]: {}
          };
          state[func_dec(18)] = Date[func_dec(26)]();
        })[func_dec(62)](() => {
          state[func_dec(68)] = {
            [func_dec(69)]: {}
          };
          state[func_dec(18)] = Date[func_dec(26)]();
        })[func_dec(61)](() => {
          var_c = null;
        });
      }
      await var_c;
    }
  }
  if (var_bm - state[func_dec(20)] > CACHE_TTL_BACKUP_IP) {
    if (!var_d) {
      var_d = (var_bk[func_dec(0)] ? func_b(var_bk, func_dec(19)) : Promise[func_dec(70)](null))[func_dec(63)](var_bq => {
        state[func_dec(71)] = var_bq;
        state[func_dec(20)] = Date[func_dec(26)]();
      })[func_dec(62)](() => {
        state[func_dec(20)] = Date[func_dec(26)]();
      })[func_dec(61)](() => {
        var_d = null;
      });
    }
    await var_d;
  }
  state[func_dec(64)][func_dec(72)] = state[func_dec(71)] ?? var_bk[func_dec(73)] ?? func_dec(46);
}
export { func_j as loadSysConfig };
async function func_k(var_br, var_bs, var_bt) {
  if (!var_br || !var_br[func_dec(0)]) return;
  try {
    const var_bu = new Date()[func_dec(74)]();
    let var_bv = [];
    const var_bw = await func_b(var_br, func_dec(75));
    if (var_bw) var_bv = JSON[func_dec(65)](var_bw);
    var_bv[func_dec(76)]({
      [func_dec(77)]: var_bu,
      [func_dec(78)]: var_bs,
      [func_dec(79)]: var_bt
    });
    if (var_bv[func_dec(12)] > 50) var_bv = var_bv[func_dec(80)](0, 50);
    await func_c(var_br, func_dec(75), JSON[func_dec(66)](var_bv));
  } catch (var_bx) {}
}
export { func_k as logActivity };
async function func_l(var_by, var_bz, var_ca) {
  try {
    if (var_by[func_dec(81)] === func_dec(82)) {
      const var_cb = await var_by[func_dec(83)]();
      if (!var_ca(var_by, var_cb)) {
        return new Response(JSON[func_dec(66)]({
          [func_dec(84)]: false
        }), {
          [func_dec(85)]: 401
        });
      }
      let var_cc = [];
      if (var_bz[func_dec(0)]) {
        const var_cd = await func_b(var_bz, func_dec(75));
        if (var_cd) var_cc = JSON[func_dec(65)](var_cd);
      }
      return new Response(JSON[func_dec(66)]({
        [func_dec(84)]: true,
        [func_dec(86)]: var_cc
      }), {
        [func_dec(85)]: 200
      });
    }
    return new Response(func_dec(87), {
      [func_dec(85)]: 200
    });
  } catch (var_ce) {
    return new Response(JSON[func_dec(66)]({
      [func_dec(84)]: false
    }), {
      [func_dec(85)]: 400
    });
  }
}
export { func_l as handleLogs };