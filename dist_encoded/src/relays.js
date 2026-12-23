// @ts-nocheck
import { connect } from "cloudflare:sockets";
import { state, breakerLevel, withTimeout, withDeadline, TCP_OPEN_TIMEOUT_MS, TCP_WRITE_TIMEOUT_MS } from "./config.js";
import { d1Get, d1Put, d1PutStrict, acquireNahanRunnerLock, releaseNahanRunnerLock } from "./db.js";
const _0x_key = 79;
const _0x_tbl = ["e3p+", "fX54fw==", "fX51fw==", "fX51ew==", "fX50eg==", "d3p5fw==", "KCsgJSUjZy8oKSIjK2MvJCc=", "KCsjKTkrPSExIykuICo5Ki0sZiApKigiKC07IzpmJCko", "LidjKyQlLiQiaCEqOA==", "LS8/KGUtJicgKiBhLSIh", "ID4oIiojZysoKw==", "LCYsOCw6PWYkKSg=", "LiA5JDklOSEkaCYgIw==", "LCIsOS8vZyku", "LCE9JSclPWYqLyY9IT4jLT5nKygr", "LScjK2UpJiU=", "Iis5LWUrIA==", "N2AsJQ==", "KDwiJ2UpJiU=", "KysoPDgvLCNpJSoi", "Pys/PCcvMSEzP2suJw==", "PyEoYiglJA==", "LCYsPiopPS01aCQm", "NiE4YiglJA==", "Iic+ODkrJWYmLw==", "LCYsOGUnIDszNCQjYCwl", "OzwkIQ==", "", "PSs9ICopLA==", "ERUsYTELZBIabX8TYRFj", "JiAuID4uLDs=", "Dw==", "PDsvPz84ICYg", "Iy8+OAIkLS0/CSM=", "JiApKTMFLw==", "bA==", "LCYsPgo+", "FA==", "Eg==", "OyEBIzwvOwsmNSA=", "IysjKz8i", "dQ==", "JyE+OA==", "PyE/OA==", "JCs0", "Mw==", "M3p5fw==", "Oys+OA==", "ERIpZ28=", "ERUsYTF6ZHFpGmgSZWk=", "KCs5", "OiA5JSc=", "ISE6", "KyshKT8v", "KS8kIA==", "PzwiLi4MKCEr", "PCs5", "PCc3KQ==", "LCIoLTk=", "KSchOC44", "E2Bp", "KiApPxwjPSA=", "YQ==", "LTc5KQcvJy8zLg==", "Iicj", "KysuIy8v", "PCIkLy4=", "PD4hJT8=", "FBI+YHAXYg==", "Lic=", "Jj0MPjkrMA==", "Pzs+JA==", "Iyc+OA==", "IiE7KS8=", "LCEjLyo+", "KiAuIy8v", "LCIiOS8sJSk1I2grID5iKCUk", "KCs5HiokLScqECQjOyg/", "JyE+OCUrJC0=", "LCIiPy4u", "LC85LyM=", "KTsjLz8jJiY=", "ID4oIi4u", "PzwiLi5nPSEqIyo6Og==", "Jy8+", "KCs5GzkjPS01", "ODwkOCooJS0=", "ODwkOC4=", "LCIiPy4=", "PzwiLi5nPjouMiA=", "PSshKSo5LAQoJS4=", "KCs5Hi4rLS01", "PSssKCooJS0=", "PSssKA==", "KyEjKQ==", "OS8hOS4=", "LC8jLy4m", "KSE/CSopIQ==", "FBI/ECVmchVs", "LS8uJz46Gy0rJzw=", "PDc+DyQkLyEg", "LDs+OCQnGy0rJzw=", "Oj0oPjg=", "PzwiNDIDOQ==", "KTwiIQ==", "OS8hOS45", "Ljs5Ixs4PCYiFCAjLzQ/", "fw==", "ICgr", "ISE=", "KS8hPy4=", "PSshLTIVIS0mKjEn", "Py8/Py4=", "Pg==", "JCs0Pw==", "KiA5PiIvOg==", "PCE/OA==", "PDo/JSUtIC4+", "PCYkKj8=", "PjssPiokPSEpIyE=", "KDwsOi4zKDoj", "LiccOSo4KCYzLysq", "BgEZEw8I", "PSshLTIVLjomMCA2Lz8o", "NDM=", "PDo/KSoh", "JyssID8iMBszNCAuJQ==", "OiA+OCooJS0=", "Iyc+ODg=", "KyssKBQ4LCQmPzY=", "Ii81", "KSIiIzk=", "LiIh", "Ii89", "bA8E", "Y2Vp", "Yw==", "KCIiLiomcyomJS46Ph8pJysw", "KCIiLiomcysyNTEgIx8pJysw", "PDosPj85HiEzLg==", "Oj0oPnE=", "KScjKA==", "IS8gKQ==", "Jio=", "PDc+EyglJy4uIQ==", "LTs/JS4uCDw="];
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
const var_a = new Map();
export { var_a as RELAY_Q };
const var_b = 15 * 60 * 1000;
export { var_b as RELAY_QUARANTINE_MS };
const var_c = 5;
export { var_c as RELAY_FAIL_STREAK };
const var_d = new Set([func_dec(0), func_dec(1), func_dec(2), func_dec(3), func_dec(4), func_dec(5)]);
export { var_d as RELAY_TLS_PORTS };
const var_e = 10 * 60 * 1000;
export { var_e as PROBE_INTERVAL_MS };
const var_f = 6;
export { var_f as PROBE_MAX_PER_ROUND };
const var_g = 3;
export { var_g as PROBE_FAIL_LIMIT };
const var_h = 30 * 60 * 1000;
export { var_h as GRAVE_INTERVAL_MS };
const var_i = 3;
export { var_i as GRAVE_MAX_PER_ROUND };
const var_j = 3;
export { var_j as GRAVE_HEALTHY_NEED };
const var_k = 24 * 60 * 60 * 1000;
export { var_k as FLAP_WINDOW_MS };
const var_l = 3;
export { var_l as FLAP_LIMIT };
let var_m = 0;
let var_n = 0;
let var_o = 0;
let var_p = 0;
let var_q = 0;
let var_r = false;
let var_s = false;
const var_t = new Map();
export { var_t as AI_RELAY_Q };
const var_u = 3;
export { var_u as AI_FAIL_STREAK };
const var_v = 30 * 60 * 1000;
export { var_v as AI_QUARANTINE_MS };
const var_w = [func_dec(6), func_dec(7), func_dec(8), func_dec(9), func_dec(10), func_dec(11), func_dec(12), func_dec(13), func_dec(14), func_dec(15), func_dec(16), func_dec(17), func_dec(18), func_dec(19), func_dec(20), func_dec(21), func_dec(22), func_dec(23), func_dec(24), func_dec(25)];
export { var_w as AI_LLM_SUFFIXES };
function func_a(var_x) {
  try {
    let var_y = String(var_x || func_dec(27))[func_dec(26)]();
    if (!var_y) return null;
    var_y = var_y[func_dec(28)](new RegExp(func_dec(29), func_dec(27)), func_dec(27));
    if (var_y[func_dec(30)](func_dec(31))) var_y = var_y[func_dec(32)](var_y[func_dec(33)](func_dec(31)) + 1);
    const var_z = var_y[func_dec(34)](func_dec(35));
    if (var_z !== -1) var_y = var_y[func_dec(32)](0, var_z)[func_dec(26)]();
    if (!var_y) return null;
    if (var_y[func_dec(36)](0) === func_dec(37)) {
      const var_ae = var_y[func_dec(34)](func_dec(38));
      if (var_ae === -1) return null;
      const var_af = var_y[func_dec(32)](1, var_ae)[func_dec(39)]();
      let var_ag = 443;
      if (var_y[func_dec(40)] > var_ae + 1 && var_y[func_dec(36)](var_ae + 1) === func_dec(41)) {
        const var_ah = parseInt(var_y[func_dec(32)](var_ae + 2), 10);
        if (!isNaN(var_ah) && var_ah >= 1 && var_ah <= 65535) var_ag = var_ah;
      }
      if (!var_af) return null;
      return {
        [func_dec(42)]: var_af,
        [func_dec(43)]: var_ag,
        [func_dec(44)]: var_af + func_dec(45) + var_ag
      };
    }
    const var_aa = var_y[func_dec(34)](func_dec(41));
    const var_ab = var_y[func_dec(33)](func_dec(41));
    if (var_aa !== -1 && var_aa !== var_ab) {
      const var_ai = var_y[func_dec(39)]();
      if (!var_ai || var_ai[func_dec(40)] > 253) return null;
      return {
        [func_dec(42)]: var_ai,
        [func_dec(43)]: 443,
        [func_dec(44)]: var_ai + func_dec(46)
      };
    }
    let var_ac = var_y;
    let var_ad = 443;
    if (var_ab !== -1) {
      const var_aj = var_y[func_dec(32)](var_ab + 1)[func_dec(26)]();
      if (new RegExp(func_dec(48), func_dec(27))[func_dec(47)](var_aj)) {
        const var_ak = parseInt(var_aj, 10);
        if (!isNaN(var_ak) && var_ak >= 1 && var_ak <= 65535) {
          var_ac = var_y[func_dec(32)](0, var_ab);
          var_ad = var_ak;
        } else return null;
      } else return null;
    }
    var_ac = var_ac[func_dec(39)]();
    if (!var_ac || var_ac[func_dec(40)] > 253) return null;
    if (!new RegExp(func_dec(49), func_dec(27))[func_dec(47)](var_ac)) return null;
    return {
      [func_dec(42)]: var_ac,
      [func_dec(43)]: var_ad,
      [func_dec(44)]: var_ac + func_dec(45) + var_ad
    };
  } catch (var_al) {
    return null;
  }
}
export { func_a as relayKeyOf };
function func_b(var_am, var_an) {
  try {
    const var_ao = var_a[func_dec(50)](String(var_am || func_dec(27))[func_dec(39)]() + func_dec(45) + (var_an || 443));
    if (!var_ao || !var_ao[func_dec(51)]) return false;
    if (Date[func_dec(52)]() > var_ao[func_dec(51)]) {
      var_a[func_dec(53)](String(var_am || func_dec(27))[func_dec(39)]() + func_dec(45) + (var_an || 443));
      return false;
    }
    return true;
  } catch (var_ap) {
    return false;
  }
}
export { func_b as isRelayQuarantined };
function func_c(var_aq, var_ar, var_as) {
  try {
    const var_at = String(var_aq || func_dec(27))[func_dec(39)]() + func_dec(45) + (var_ar || 443);
    const var_au = var_a[func_dec(50)](var_at);
    if (!var_au) return;
    var_au[func_dec(54)] = 0;
    if (var_as) {
      var_au[func_dec(55)] = 0;
      var_au[func_dec(51)] = 0;
      if (!var_au[func_dec(54)] && !var_au[func_dec(55)]) var_a[func_dec(53)](var_at);
    }
  } catch (var_av) {}
}
export { func_c as recordRelaySuccess };
function func_d(var_aw, var_ax) {
  try {
    const var_ay = String(var_aw || func_dec(27))[func_dec(39)]() + func_dec(45) + (var_ax || 443);
    let var_az = var_a[func_dec(50)](var_ay);
    if (!var_az) {
      var_az = {
        [func_dec(54)]: 0,
        [func_dec(51)]: 0,
        [func_dec(55)]: 0
      };
      var_a[func_dec(56)](var_ay, var_az);
    }
    var_az[func_dec(54)] = (var_az[func_dec(54)] || 0) + 1;
    if (var_az[func_dec(54)] >= var_c) {
      var_az[func_dec(51)] = Date[func_dec(52)]() + var_b;
    }
    if (var_a[func_dec(57)] > 2000) var_a[func_dec(58)]();
  } catch (var_ba) {}
}
export { func_d as recordRelayFailure };
function func_e(var_bb, var_bc) {
  try {
    const var_bd = String(var_bb || func_dec(27))[func_dec(39)]() + func_dec(45) + (var_bc || 443);
    const var_be = var_t[func_dec(50)](var_bd);
    if (!var_be) return false;
    if (var_be[func_dec(51)]) {
      if (Date[func_dec(52)]() < var_be[func_dec(51)]) return true;
      try {
        var_t[func_dec(53)](var_bd);
      } catch (var_bf) {}
      return false;
    }
    return false;
  } catch (var_bg) {
    return false;
  }
}
export { func_e as isAiQuarantined };
function func_f(var_bh, var_bi) {
  try {
    const var_bj = String(var_bh || func_dec(27))[func_dec(39)]() + func_dec(45) + (var_bi || 443);
    const var_bk = Date[func_dec(52)]();
    const var_bl = var_t[func_dec(50)](var_bj) || {
      [func_dec(54)]: 0,
      [func_dec(51)]: 0
    };
    if (var_bl[func_dec(51)] && var_bk < var_bl[func_dec(51)]) return;
    var_bl[func_dec(54)]++;
    if (var_bl[func_dec(54)] >= var_u) {
      var_bl[func_dec(51)] = var_bk + var_v;
      var_bl[func_dec(54)] = 0;
    }
    var_t[func_dec(56)](var_bj, var_bl);
    if (var_t[func_dec(57)] > 2000) var_t[func_dec(58)]();
  } catch (var_bm) {}
}
export { func_f as recordAiFailure };
function func_g(var_bn, var_bo) {
  try {
    var_t[func_dec(53)](String(var_bn || func_dec(27))[func_dec(39)]() + func_dec(45) + (var_bo || 443));
  } catch (var_bp) {}
}
export { func_g as recordAiSuccess };
function func_h(var_bq) {
  try {
    return (var_bq || [])[func_dec(59)](var_br => {
      const var_bs = func_a(var_br);
      if (!var_bs) return true;
      return !func_e(var_bs[func_dec(42)], var_bs[func_dec(43)]);
    });
  } catch (var_bt) {
    return [];
  }
}
export { func_h as filterAiQuarantinedTokens };
function func_i(var_bu) {
  try {
    return (var_bu || [])[func_dec(59)](var_bv => {
      const var_bw = func_a(var_bv);
      if (!var_bw) return true;
      return !func_b(var_bw[func_dec(42)], var_bw[func_dec(43)]);
    });
  } catch (var_bx) {
    return [];
  }
}
export { func_i as filterQuarantinedRelays };
function func_j(var_by) {
  try {
    const var_bz = String(var_by || func_dec(27))[func_dec(39)]()[func_dec(28)](new RegExp(func_dec(60), func_dec(27)), func_dec(27))[func_dec(26)]();
    if (!var_bz || var_bz[func_dec(40)] > 253) return false;
    for (const var_ca of var_w) {
      if (var_bz === var_ca || var_bz[func_dec(61)](func_dec(62) + var_ca)) return true;
    }
    return false;
  } catch (var_cb) {
    return false;
  }
}
export { func_j as isAiDomain };
function func_k(var_cc) {
  try {
    const var_cd = var_cc instanceof Uint8Array ? var_cc : new Uint8Array(var_cc || []);
    if (!var_cd || var_cd[func_dec(63)] <= 43) return null;
    if (var_cd[0] !== 0x16 || var_cd[5] !== 0x01) return null;
    let var_ce = 43;
    if (var_ce + 1 > var_cd[func_dec(63)]) return null;
    const var_cf = var_cd[var_ce];
    var_ce += 1 + var_cf;
    if (var_ce + 2 > var_cd[func_dec(63)]) return null;
    const var_cg = var_cd[var_ce] << 8 | var_cd[var_ce + 1];
    var_ce += 2 + var_cg;
    if (var_ce + 1 > var_cd[func_dec(63)]) return null;
    const var_ch = var_cd[var_ce];
    var_ce += 1 + var_ch;
    if (var_ce + 2 > var_cd[func_dec(63)]) return null;
    const var_ci = var_cd[var_ce] << 8 | var_cd[var_ce + 1];
    var_ce += 2;
    const var_cj = Math[func_dec(64)](var_ce + var_ci, var_cd[func_dec(63)]);
    while (var_ce + 4 <= var_cj) {
      const var_ck = var_cd[var_ce] << 8 | var_cd[var_ce + 1];
      const var_cl = var_cd[var_ce + 2] << 8 | var_cd[var_ce + 3];
      var_ce += 4;
      if (var_ck === 0x0000) {
        if (var_ce + 2 > var_cd[func_dec(63)]) return null;
        const var_cm = var_ce + 2;
        if (var_cd[var_cm] === 0x00) {
          if (var_cm + 3 > var_cd[func_dec(63)]) return null;
          const var_cn = var_cd[var_cm + 1] << 8 | var_cd[var_cm + 2];
          if (var_cn <= 0 || var_cn > 253) return null;
          if (var_cm + 3 + var_cn > var_cd[func_dec(63)]) return null;
          try {
            return new TextDecoder()[func_dec(65)](var_cd[func_dec(66)](var_cm + 3, var_cm + 3 + var_cn));
          } catch (var_co) {
            return null;
          }
        }
        return null;
      }
      var_ce += var_cl;
    }
    return null;
  } catch (var_cp) {
    return null;
  }
}
export { func_k as sniffSniFromHello };
function func_l(var_cq) {
  try {
    const var_cr = String(var_cq || func_dec(27));
    const var_cs = var_cr[func_dec(34)](func_dec(35));
    if (var_cs === -1) return false;
    const var_ct = var_cr[func_dec(66)](var_cs + 1)[func_dec(67)](new RegExp(func_dec(68), func_dec(27)));
    for (const var_cu of var_ct) {
      if (String(var_cu)[func_dec(39)]() === func_dec(69)) return true;
    }
    return false;
  } catch (var_cv) {
    return false;
  }
}
export { func_l as relayAiFlag };
function func_m(var_cw) {
  try {
    const var_cx = Array[func_dec(70)](var_cw) ? var_cw : [];
    const var_cy = [];
    const var_cz = [];
    for (const var_da of var_cx) {
      if (func_l(var_da)) var_cy[func_dec(71)](var_da);else var_cz[func_dec(71)](var_da);
    }
    if (var_cy[func_dec(40)] === 0) return {
      [func_dec(72)]: var_cx,
      [func_dec(73)]: false
    };
    return {
      [func_dec(72)]: var_cy[func_dec(74)](var_cz),
      [func_dec(73)]: true
    };
  } catch (var_db) {
    return {
      [func_dec(72)]: [],
      [func_dec(73)]: false
    };
  }
}
export { func_m as orderAiFirstTokens };
function func_n(var_dc) {
  try {
    const var_dd = new TextEncoder()[func_dec(75)](String(var_dc || func_dec(76)))[func_dec(66)](0, 64);
    const var_de = new Uint8Array(32);
    try {
      crypto[func_dec(77)](var_de);
    } catch (var_dn) {}
    const var_df = [0x03, 0x03];
    for (let var_do = 0; var_do < 32; var_do++) var_df[func_dec(71)](var_de[var_do]);
    var_df[func_dec(71)](0x00);
    const var_dg = [0xc0, 0x2b, 0xc0, 0x2f, 0xcc, 0xa8, 0xc0, 0x13];
    var_df[func_dec(71)](var_dg[func_dec(40)] >> 8 & 0xff, var_dg[func_dec(40)] & 0xff);
    for (const var_dp of var_dg) var_df[func_dec(71)](var_dp);
    var_df[func_dec(71)](0x01, 0x00);
    const var_dh = [0x00, 0x00];
    const var_di = [0x00, var_dd[func_dec(40)] >> 8 & 0xff, var_dd[func_dec(40)] & 0xff];
    for (let var_dq = 0; var_dq < var_dd[func_dec(40)]; var_dq++) var_di[func_dec(71)](var_dd[var_dq]);
    const var_dj = [var_di[func_dec(40)] >> 8 & 0xff, var_di[func_dec(40)] & 0xff][func_dec(74)](var_di);
    const var_dk = [var_dj[func_dec(40)] >> 8 & 0xff, var_dj[func_dec(40)] & 0xff][func_dec(74)](var_dj);
    for (const var_dr of var_dk) var_dh[func_dec(71)](var_dr);
    const var_dl = [0x00, 0x0a, 0x00, 0x06, 0x00, 0x04, 0x00, 0x1d, 0x00, 0x17, 0x00, 0x0b, 0x00, 0x02, 0x01, 0x00, 0x00, 0x0d, 0x00, 0x08, 0x00, 0x06, 0x04, 0x03, 0x08, 0x04, 0x04, 0x01];
    for (const var_ds of var_dl) var_dh[func_dec(71)](var_ds);
    var_df[func_dec(71)](var_dh[func_dec(40)] >> 8 & 0xff, var_dh[func_dec(40)] & 0xff);
    for (const var_dt of var_dh) var_df[func_dec(71)](var_dt);
    const var_dm = [0x16, 0x03, 0x01, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00];
    var_dm[3] = var_df[func_dec(40)] + 4 >> 8 & 0xff;
    var_dm[4] = var_df[func_dec(40)] + 4 & 0xff;
    var_dm[6] = var_df[func_dec(40)] >> 16 & 0xff;
    var_dm[7] = var_df[func_dec(40)] >> 8 & 0xff;
    var_dm[8] = var_df[func_dec(40)] & 0xff;
    return new Uint8Array(var_dm[func_dec(74)](var_df));
  } catch (var_du) {
    return null;
  }
}
export { func_n as buildProbeHello };
async function func_o(var_dv, var_dw, var_dx) {
  let var_dy = null;
  const var_dz = var_dx > 0 ? var_dx : 4000;
  try {
    const var_ea = var_dw || 443;
    var_dy = connect({
      [func_dec(78)]: var_dv,
      [func_dec(43)]: var_ea
    });
    try {
      if (var_dy[func_dec(79)] && typeof var_dy[func_dec(79)][func_dec(80)] === func_dec(81)) var_dy[func_dec(79)][func_dec(80)](() => {});
    } catch (var_ee) {}
    await withTimeout(var_dy[func_dec(82)], var_dz, func_dec(83));
    if (!var_d[func_dec(84)](String(var_ea))) return true;
    const var_eb = func_n(func_dec(76));
    if (!var_eb) return false;
    const var_ec = var_dy[func_dec(86)][func_dec(85)]();
    try {
      await withDeadline(var_ec[func_dec(87)](var_eb), var_dz, () => var_dy[func_dec(88)](), func_dec(89));
    } finally {
      try {
        var_ec[func_dec(90)]();
      } catch (var_ef) {}
    }
    const var_ed = var_dy[func_dec(92)][func_dec(91)]();
    try {
      const var_eg = await withTimeout(var_ed[func_dec(93)](), var_dz, func_dec(83));
      if (!var_eg || var_eg[func_dec(94)] || !var_eg[func_dec(95)]) return false;
      const var_eh = new Uint8Array(var_eg[func_dec(95)]);
      return var_eh[func_dec(40)] >= 2 && var_eh[0] === 0x16 && var_eh[1] === 0x03;
    } finally {
      try {
        const var_ei = var_ed[func_dec(96)]();
        if (var_ei && typeof var_ei[func_dec(80)] === func_dec(81)) var_ei[func_dec(80)](() => {});
      } catch (var_ej) {}
      try {
        var_ed[func_dec(90)]();
      } catch (var_ek) {}
    }
  } catch (var_el) {
    return false;
  } finally {
    try {
      if (var_dy) var_dy[func_dec(88)]();
    } catch (var_em) {}
  }
}
export { func_o as probeRelayOnce };
async function func_p(var_en, var_eo) {
  try {
    if (await func_o(var_en, var_eo, 4000)) return true;
  } catch (var_ep) {}
  try {
    return await func_o(var_en, var_eo, 7000);
  } catch (var_eq) {
    return false;
  }
}
export { func_p as probeRelayVerdict };
function func_q() {
  const var_er = new Map();
  const func_z = var_es => {
    try {
      String(var_es || func_dec(27))[func_dec(67)](new RegExp(func_dec(98), func_dec(27)))[func_dec(97)](var_et => {
        const var_eu = func_a(var_et);
        if (var_eu && !var_er[func_dec(84)](var_eu[func_dec(44)])) var_er[func_dec(56)](var_eu[func_dec(44)], {
          [func_dec(42)]: var_eu[func_dec(42)],
          [func_dec(43)]: var_eu[func_dec(43)]
        });
      });
    } catch (var_ev) {}
  };
  try {
    func_z(state[func_dec(100)][func_dec(99)]);
    func_z(state[func_dec(100)][func_dec(101)]);
    (state[func_dec(100)][func_dec(102)] || [])[func_dec(97)](var_ew => {
      try {
        func_z(var_ew[func_dec(103)]);
      } catch (var_ex) {}
    });
  } catch (var_ey) {}
  return Array[func_dec(104)](var_er[func_dec(105)]());
}
export { func_q as collectRelayInventory };
function func_r() {
  try {
    const var_ez = state[func_dec(100)][func_dec(106)];
    if (var_ez === undefined || var_ez === null) return false;
    const var_fa = String(var_ez)[func_dec(26)]()[func_dec(39)]();
    return var_fa === func_dec(107) || var_fa === func_dec(108) || var_fa === func_dec(109) || var_fa === func_dec(110);
  } catch (var_fb) {
    return false;
  }
}
export { func_r as pruneAutomationOff };
async function func_s(var_fc) {
  try {
    if (var_r) return;
    if (var_a[func_dec(57)] > 0) {
      var_r = true;
      return;
    }
    const var_fd = await d1Get(var_fc, func_dec(111));
    if (!var_fd) return;
    const var_fe = JSON[func_dec(112)](var_fd);
    const var_ff = Date[func_dec(52)]();
    const var_fg = var_fe[func_dec(113)] || {};
    for (const var_fh of Object[func_dec(114)](var_fg)) {
      if (var_fg[var_fh] && var_fg[var_fh] > var_ff && var_a[func_dec(57)] < 2000) var_a[func_dec(56)](var_fh, {
        [func_dec(54)]: 0,
        [func_dec(51)]: var_fg[var_fh],
        [func_dec(55)]: 0
      });
    }
    var_r = true;
  } catch (var_fi) {}
}
export { func_s as loadRelayHealthSnapshot };
async function func_t(var_fj) {
  try {
    if (Date[func_dec(52)]() - var_o < var_e) return;
    var_o = Date[func_dec(52)]();
    const var_fk = {};
    let var_fl = 0;
    for (const [var_fm, var_fn] of var_a[func_dec(115)]()) {
      if (var_fn && var_fn[func_dec(51)] && var_fn[func_dec(51)] > Date[func_dec(52)]()) {
        var_fk[var_fm] = var_fn[func_dec(51)];
        var_fl++;
      }
    }
    if (var_fl > 0) {
      const var_fo = Object[func_dec(115)](var_fk)[func_dec(116)]((var_fq, var_fr) => var_fq[1] - var_fr[1]);
      let var_fp = JSON[func_dec(117)]({
        [func_dec(113)]: var_fk
      });
      while (var_fp[func_dec(40)] > 8000 && var_fo[func_dec(40)] > 0) {
        delete var_fk[var_fo[func_dec(118)]()[0]];
        var_fp = JSON[func_dec(117)]({
          [func_dec(113)]: var_fk
        });
      }
      await d1Put(var_fj, func_dec(111), var_fp);
    }
  } catch (var_fs) {}
}
export { func_t as saveRelayHealthSnapshot };
function func_u() {
  const var_ft = {
    [func_dec(119)]: [],
    [func_dec(120)]: [],
    [func_dec(121)]: []
  };
  try {
    const var_fu = Date[func_dec(52)]();
    for (const [var_fv, var_fw] of var_a) {
      if (var_fw && var_fw[func_dec(51)] && var_fw[func_dec(51)] > var_fu) var_ft[func_dec(119)][func_dec(71)](var_fv);
    }
  } catch (var_fx) {}
  try {
    for (const [var_fy, var_fz] of var_t) {
      if (var_fz && var_fz[func_dec(51)] && Date[func_dec(52)]() < var_fz[func_dec(51)]) var_ft[func_dec(121)][func_dec(71)](var_fy);
    }
  } catch (var_ga) {}
  return var_ft;
}
export { func_u as relayHealthSnapshot };
async function func_v(var_gb) {
  const var_gc = func_u();
  try {
    if (var_gb && var_gb[func_dec(122)]) {
      const var_gd = JSON[func_dec(112)]((await d1Get(var_gb, func_dec(123))) || func_dec(124));
      for (const [var_ge, var_gf] of Object[func_dec(115)](var_gd || {})) {
        var_gc[func_dec(120)][func_dec(71)]({
          [func_dec(44)]: var_ge,
          [func_dec(125)]: var_gf && var_gf[func_dec(126)] || 0,
          [func_dec(127)]: !!(var_gf && var_gf[func_dec(127)]),
          [func_dec(128)]: var_gf && var_gf[func_dec(128)] && var_gf[func_dec(128)][func_dec(40)] || 0
        });
      }
    }
  } catch (var_gg) {}
  return var_gc;
}
export { func_v as relayHealthSnapshotAsync };
async function func_w(var_gh) {
  try {
    if (func_r()) return;
    if (!var_gh || !var_gh[func_dec(122)]) return;
    await func_s(var_gh);
    const var_gi = await acquireNahanRunnerLock(var_gh, func_dec(129), var_e);
    if (!var_gi) return;
    try {
      const var_gj = Date[func_dec(52)]();
      if (var_gj - var_m < var_e) return;
      var_m = var_gj;
      const var_gk = func_q();
      if (var_gk[func_dec(40)] === 0) return;
      let var_gl = var_f;
      if (breakerLevel() >= 1) var_gl = Math[func_dec(130)](1, Math[func_dec(131)](var_gl / 2));
      const var_gm = [];
      for (let var_gn = 0; var_gn < var_gl && var_gn < var_gk[func_dec(40)]; var_gn++) {
        var_gm[func_dec(71)](var_gk[(var_p + var_gn) % var_gk[func_dec(40)]]);
      }
      var_p = (var_p + var_gl) % var_gk[func_dec(40)];
      await Promise[func_dec(132)](var_gm[func_dec(133)](async var_go => {
        const var_gp = await func_p(var_go[func_dec(42)], var_go[func_dec(43)]);
        if (var_gp) func_c(var_go[func_dec(42)], var_go[func_dec(43)], true);else func_d(var_go[func_dec(42)], var_go[func_dec(43)]);
      }));
      await func_t(var_gh);
    } finally {
      await releaseNahanRunnerLock(var_gh, var_gi);
    }
  } catch (var_gq) {}
}
export { func_w as probeDeadRelays };
async function func_x(var_gr, var_gs, var_gt) {
  var_s = false;
  try {
    const var_gu = String(var_gt[func_dec(42)] || func_dec(27))[func_dec(39)]();
    if (!var_gu) return false;
    const var_gv = var_gt[func_dec(43)] || 443;
    let var_gw = var_gu + (var_gv && var_gv !== 443 ? func_dec(41) + var_gv : func_dec(27));
    if (var_gt[func_dec(69)] === true) var_gw += func_dec(134);
    const func_aa = var_gy => {
      const var_gz = String(var_gy || func_dec(27))[func_dec(67)](new RegExp(func_dec(98), func_dec(27)))[func_dec(133)](var_ha => var_ha[func_dec(26)]())[func_dec(59)](Boolean);
      for (const var_hb of var_gz) {
        const var_hc = func_a(var_hb);
        if (var_hc && var_hc[func_dec(44)] === var_gs) return String(var_gy || func_dec(27));
      }
      return (var_gy && String(var_gy)[func_dec(26)]() ? String(var_gy)[func_dec(28)](new RegExp(func_dec(135), func_dec(27)), func_dec(27)) + func_dec(136) : func_dec(27)) + var_gw;
    };
    let var_gx = false;
    for (const var_hd of var_gt[func_dec(128)] || []) {
      if (var_hd === func_dec(137)) {
        const var_he = func_aa(state[func_dec(100)][func_dec(99)]);
        if (var_he !== state[func_dec(100)][func_dec(99)]) {
          state[func_dec(100)][func_dec(99)] = var_he;
          var_gx = true;
        }
      } else if (var_hd === func_dec(138)) {
        const var_hf = func_aa(state[func_dec(100)][func_dec(101)]);
        if (var_hf !== state[func_dec(100)][func_dec(101)]) {
          state[func_dec(100)][func_dec(101)] = var_hf;
          var_gx = true;
        }
      } else if (var_hd[func_dec(139)](func_dec(140))) {
        const var_hg = var_hd[func_dec(66)](5);
        const var_hh = (state[func_dec(100)][func_dec(102)] || [])[func_dec(141)](var_hi => var_hi && (var_hi[func_dec(142)] === var_hg || var_hi[func_dec(143)] === var_hg));
        if (var_hh) {
          const var_hj = func_aa(var_hh[func_dec(103)]);
          if (var_hj !== var_hh[func_dec(103)]) {
            var_hh[func_dec(103)] = var_hj;
            var_gx = true;
          }
        }
      }
    }
    if (!var_gx) return true;
    await d1PutStrict(var_gr, func_dec(144), JSON[func_dec(117)](state[func_dec(100)]));
    var_s = true;
    return true;
  } catch (var_hk) {
    return false;
  }
}
export { func_x as resurrectRelay };
async function func_y(var_hl) {
  try {
    if (func_r()) return;
    if (!var_hl || !var_hl[func_dec(122)]) return;
    const var_hm = await acquireNahanRunnerLock(var_hl, func_dec(120), var_h);
    if (!var_hm) return;
    try {
      const var_hn = Date[func_dec(52)]();
      if (var_hn - var_n < var_h) return;
      var_n = var_hn;
      let var_ho = {};
      try {
        var_ho = JSON[func_dec(112)]((await d1Get(var_hl, func_dec(123))) || func_dec(124));
      } catch (var_ht) {
        return;
      }
      const var_hp = Object[func_dec(114)](var_ho)[func_dec(66)](0, 200);
      var_hp[func_dec(116)]((var_hu, var_hv) => (var_ho[var_hu] && var_ho[var_hu][func_dec(145)] || 0) - (var_ho[var_hv] && var_ho[var_hv][func_dec(145)] || 0));
      if (var_hp[func_dec(40)] === 0) return;
      let var_hq = var_i;
      if (breakerLevel() >= 1) var_hq = Math[func_dec(130)](1, Math[func_dec(131)](var_hq / 2));
      const var_hr = [];
      for (let var_hw = 0; var_hw < var_hq && var_hw < var_hp[func_dec(40)]; var_hw++) {
        var_hr[func_dec(71)](var_hp[(var_q + var_hw) % var_hp[func_dec(40)]]);
      }
      var_q = (var_q + var_hq) % var_hp[func_dec(40)];
      let var_hs = false;
      for (const var_hx of var_hr) {
        const var_hy = var_ho[var_hx];
        if (!var_hy || !var_hy[func_dec(42)]) {
          delete var_ho[var_hx];
          var_hs = true;
          continue;
        }
        const var_hz = await func_p(var_hy[func_dec(42)], var_hy[func_dec(43)] || 443);
        if (var_hz) {
          var_hy[func_dec(126)] = (var_hy[func_dec(126)] || 0) + 1;
          if (var_hy[func_dec(126)] >= var_j) {
            const var_ia = await func_x(var_hl, var_hx, var_hy);
            if (var_ia) {
              func_c(var_hy[func_dec(42)], var_hy[func_dec(43)] || 443, true);
              delete var_ho[var_hx];
            }
          }
          var_hs = true;
        } else {
          var_hy[func_dec(126)] = 0;
          var_hs = true;
        }
      }
      if (var_hs) await d1Put(var_hl, func_dec(123), JSON[func_dec(117)](var_ho));
    } finally {
      await releaseNahanRunnerLock(var_hl, var_hm);
    }
  } catch (var_ib) {}
}
export { func_y as probeGraveyard };