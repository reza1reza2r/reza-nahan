// @ts-nocheck
import { connect } from "cloudflare:sockets";
import { state, fetchT, usageTotalBytes, limitReqToBytes, REQ_BYTES_EST, TCP_OPEN_TIMEOUT_MS, TCP_WRITE_TIMEOUT_MS, UPSTREAM_WRITE_TIMEOUT_MS, UPSTREAM_QUEUE_MAX_BYTES, UPSTREAM_QUEUE_MAX_ITEMS, withDeadline, withTimeout } from "./config.js";
import { cachedD1Put, logActivity } from "./db.js";
import { lookupConfigEntry, decodeConfigUuid, getTrojanHash } from "./crypto.js";
import { relayKeyOf, filterQuarantinedRelays, filterAiQuarantinedTokens, orderAiFirstTokens, recordRelaySuccess, recordRelayFailure, recordAiSuccess, recordAiFailure, isAiDomain, sniffSniFromHello } from "./relays.js";
import { getAllProfiles, getEffectivePips } from "./subs/transformers.js";
const _0x_key = 79;
const _0x_tbl = ["ISE6", "KCs5", "Oz0=", "IQ==", "PCs5", "PCc3KQ==", "LCIoLTk=", "PSsrOTgv", "Oy8/PCI+", "ICU=", "LCIiPy4=", "KTsjLz8jJiY=", "PSshKSo5LAQoJS4=", "LC85LyM=", "LC8jLy4m", "PSs+Iyc8LA==", "OC8kOB4kPSEr", "OyYoIg==", "K39gKic/OiA=", "ODwkOC4=", "PCEuJy4+ZD81LzEqPGA5JSs/KS4qJC0iKA==", "PCEuJy4+ZD81LzEq", "PDc+GTgrLi0EJyYnKw==", "Oj0oPjg=", "PSs8Pw==", "KxwoPTg=", "LTc5KTg=", "Kww0OC45", "Iy8+OA8rMA==", "PD4hJT8=", "OyEEHwQZPTouKCI=", "Gw==", "ITsgLi44", "KSIiIzk=", "Iy8+OBgzOh00JyIqHTQiKA==", "BgEZEw8I", "PDc+DyQkLyEg", "IysjKz8i", "KSE/CSopIQ==", "ICwnKSg+", "OyEBIzwvOwsmNSA=", "PSs9ICopLA==", "Jio=", "", "Yg==", "KA==", "Jj0dLT45LCw=", "KjY9JTkzBDs=", "CjY9JTkrPSEoKGUrLzkpazgsKSQuICtuZQ==", "Zg==", "OyEBIygrJS0DJzEqHTk+IiQu", "IycgJT8eJjwmKhcqPw==", "OyELJTMvLQ==", "GzwsKi0jKmgrLygmOm0pMyksLSMjIW9m", "CAxtY2s=", "CAxk", "Kyc+LSkmLCwVIyQ8ISM=", "Kyc+LSkmLCwGMg==", "Gj0oPmsLPDwoawEmPSwuJy8t", "Gj0oPmto", "bW5l", "Zm4pJTgrKyQiIn9v", "IS8gKQ==", "OykZIyAvJw==", "OykMKCYjJwEj", "OykOJCo+ACw=", "rdTto/PFaXQleBA8Kz9sCj89J2oCLDwvLyAuLnVnJXhPRb7S3e9qdSp5EzYqPHdwZCh3aA==", "Rb7Syt9qdSp5DwF1cmIudWp1KygiIHE=", "c2EuIy8vd0K32dbSbnEudRgsKTQpK3VyYi51ag==", "Jzo5PDhwZmcmNixhOiggLi07KSpoKj0pYi4kPg==", "YD0oIi8HLDs0JyIq", "Iis5JCQu", "HwEeGA==", "JyssKC44Og==", "DCEjOC4kPWUTPzUq", "Lj49ICIpKDwuKStgJD4jJQ==", "LSEpNQ==", "PDo/JSUtIC4+", "LCYsOBQjLQ==", "Oys1OA==", "Py8/Py4VJCcjIw==", "BxoAAA==", "PDc+YSglJy4uIWgpIjg/Iw==", "PDc+EyglJy4uIQ==", "PDc+YT45KC8iayMjOz4k", "PDc+Ez45KC8i", "OS8hOS45", "Li0uKTs+", "LScjLTkzHTE3Iw==", "Ljw/LTIoPC4hIzc=", "PDosOD45", "OCsvHyQpIi0z", "Li05JT0vCicpKCAsOiQjJTk=", "AB4IAhQdGg==", "Ii81", "Li05JT0vCicpKDY=", "LiopCT0vJzwLLzY7KyMpOQ==", "OD1gLyclOi0=", "Kjw/Izk=", "OD1gKTk4Jjo=", "Iis+PyotLA==", "LTc5KQcvJy8zLg==", "Ky85LQ==", "Oj4+ODkvKCVqNzAqOyhhJDwsOiEqKjg=", "PCsjKA==", "LiI9JCpnKCssazYqIClhLjg7JzU=", "Oj4+ODkvKCVqMTcmOihhLjg7JzU=", "Iis+PyotLGUvJysrIig+Zi87Oig0", "PjsoOS5nLDo1KTc=", "JSEkIg==", "Ii89", "KTwiIQ==", "PCIkLy4=", "Py8pHz8rOzw=", "OyEeODkjJy8=", "fw==", "Oj0oPgIu", "KScjKA==", "PzwiKiImLGUpKTFiKCI5JS4=", "PSshLTIDOQ==", "PzwiNDIDOQ==", "PDosPj85HiEzLg==", "Oj0oPg0jJy8iNDU9JyM4", "PSshLTIDOQEpIiA3", "LCEjIgcjJCEz", "LCEjImYmICUuMg==", "OjskKB45KC8i", "LCEjIi4pPTs=", "Iy8+OA==", "KCs5GSIkPXlx", "YQ==", "KysuIy8v", "dQ==", "Oys+OA==", "EWYWLWYwCGUddmh2YxBnF2RgYxwnaDUPYBYWMXtkOmI=", "ERUsYTELZBJ3a3xiE2Zo", "LDs+OCQnDSY0", "PCssPigiGSk1Jyg8", "Ozc9KQ==", "Dg==", "Lj49ICIpKDwuKStgKiM/ZiA6Jyk=", "JT0iIg==", "DiA+Oy44", "JyE+OCUrJC0=", "PyE/OA==", "LCIiPy4u", "ID4oIi4u", "Kyc/KSg+ZCc3Iys=", "KSchOC44", "FBI/ECVmchVs", "OzwkIQ==", "LS8uJz46Gy0rJzw=", "LDs+OCQnGy0rJzw=", "IiE7KS8=", "Iyc+OA==", "LCYsPgglLS0GMg==", "Liw+", "Iicj", "bA==", "JyE+OA==", "PSshLTJnJjgiKA==", "Lic=", "LCEjIi4pPWUhJywjKyk=", "LCEjIi4pPWUkJyssKyEgLi4=", "KCs5GzkjPS01", "ODwkOCooJS0=", "JiAkOCIrJWUwNCw7K2ApOTgmOg==", "PSsgIz8vZCsrKTYqKg==", "PSsgIz8vZC01NCo9", "KCs5Hi4rLS01", "PSssKCooJS0=", "KyEjKQ==", "OS8hOS4=", "PSssKA==", "Pyc9KWYvJyw=", "Pyc9KWYvOzooNA=="];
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
export { var_a as WS_RATE };
function func_a(var_b) {
  try {
    const var_c = Date[func_dec(0)]();
    let var_d = var_a[func_dec(1)](var_b);
    if (!var_d || var_c - var_d[func_dec(2)] > 60000) {
      var_d = {
        [func_dec(3)]: 0,
        [func_dec(2)]: var_c
      };
      var_a[func_dec(4)](var_b, var_d);
    }
    var_d[func_dec(3)]++;
    if (var_a[func_dec(5)] > 10000) var_a[func_dec(6)]();
    if (var_d[func_dec(3)] > 400) return func_dec(7);
    if (var_d[func_dec(3)] > 120) return func_dec(8);
    return func_dec(9);
  } catch (var_e) {
    return func_dec(9);
  }
}
export { func_a as wsRateCheck };
function func_b(var_f) {
  try {
    if (var_f && typeof var_f[func_dec(10)] === func_dec(11)) var_f[func_dec(10)]();
  } catch (var_g) {}
}
function func_c(var_h) {
  try {
    if (var_h && typeof var_h[func_dec(12)] === func_dec(11)) {
      const var_i = var_h[func_dec(12)]();
      if (var_i && typeof var_i[func_dec(13)] === func_dec(11)) var_i[func_dec(13)](() => {});
    }
  } catch (var_j) {}
}
function func_d(var_k) {
  try {
    if (var_k && typeof var_k[func_dec(14)] === func_dec(11)) {
      const var_l = var_k[func_dec(14)]();
      if (var_l && typeof var_l[func_dec(13)] === func_dec(11)) var_l[func_dec(13)](() => {});
    }
  } catch (var_m) {}
}
function func_e(var_n) {
  try {
    if (var_n && typeof var_n[func_dec(12)] === func_dec(11)) {
      const var_o = var_n[func_dec(12)]();
      if (var_o && typeof var_o[func_dec(13)] === func_dec(11)) var_o[func_dec(13)](() => {});
    }
  } catch (var_p) {}
}
function func_f(var_q, var_r) {
  try {
    const var_s = Promise[func_dec(15)](var_r);
    var_s[func_dec(13)](() => {});
    if (var_q && typeof var_q[func_dec(16)] === func_dec(11)) {
      try {
        var_q[func_dec(16)](var_s);
      } catch (var_t) {}
    }
  } catch (var_u) {}
}
function func_g(var_v, var_w, var_x) {
  try {
    const var_y = withTimeout(Promise[func_dec(15)]()[func_dec(17)](var_x), 8000, var_w || func_dec(18));
    func_f(var_v, var_y);
  } catch (var_z) {}
}
async function func_h(var_aa, var_ab, var_ac, var_ad = TCP_WRITE_TIMEOUT_MS) {
  if (!var_ab || typeof var_ab[func_dec(19)] !== func_dec(11)) throw new Error(func_dec(20));
  return await withDeadline(var_ab[func_dec(19)](var_ac), var_ad, () => func_b(var_aa), func_dec(21));
}
function func_i(var_ae, var_af, var_ag, var_ah) {
  if (!state[func_dec(22)]) state[func_dec(22)] = {
    [func_dec(23)]: {}
  };
  if (!state[func_dec(22)][func_dec(23)]) state[func_dec(22)][func_dec(23)] = {};
  if (!state[func_dec(22)][func_dec(23)][var_ae]) {
    state[func_dec(22)][func_dec(23)][var_ae] = {
      [func_dec(24)]: 0,
      [func_dec(25)]: 0,
      [func_dec(26)]: 0,
      [func_dec(27)]: 0,
      [func_dec(28)]: new Date()[func_dec(30)]()[func_dec(29)](func_dec(31))[0]
    };
  }
  let var_ai = state[func_dec(22)][func_dec(23)][var_ae];
  let var_aj = new Date()[func_dec(30)]()[func_dec(29)](func_dec(31))[0];
  if (var_ai[func_dec(28)] !== var_aj) {
    var_ai[func_dec(25)] = 0;
    var_ai[func_dec(27)] = 0;
    var_ai[func_dec(28)] = var_aj;
  }
  if (var_ai[func_dec(24)] === undefined) var_ai[func_dec(24)] = 0;
  if (var_ai[func_dec(25)] === undefined) var_ai[func_dec(25)] = 0;
  if (typeof var_ai[func_dec(26)] !== func_dec(32) || var_ai[func_dec(26)] < 0) var_ai[func_dec(26)] = Math[func_dec(33)]((var_ai[func_dec(24)] || 0) * REQ_BYTES_EST);
  if (typeof var_ai[func_dec(27)] !== func_dec(32) || var_ai[func_dec(27)] < 0) {
    var_ai[func_dec(27)] = var_ai[func_dec(28)] === var_aj ? Math[func_dec(33)]((var_ai[func_dec(25)] || 0) * REQ_BYTES_EST) : 0;
  }
  if (var_af === 0) {
    var_ai[func_dec(24)] += 1;
    var_ai[func_dec(25)] += 1;
  } else if (typeof var_af === func_dec(32) && var_af > 0) {
    var_ai[func_dec(26)] += Math[func_dec(33)](var_af);
    var_ai[func_dec(27)] += Math[func_dec(33)](var_af);
  }
  const var_ak = Date[func_dec(0)]();
  if (var_ak - state[func_dec(34)] > 30000) {
    state[func_dec(34)] = var_ak;
    if (var_ag && var_ag[func_dec(35)]) {
      let var_al = false;
      if (state[func_dec(36)][func_dec(23)] && state[func_dec(36)][func_dec(23)][func_dec(37)] > 0) {
        state[func_dec(36)][func_dec(23)][func_dec(38)](var_am => {
          if (!var_am || typeof var_am !== func_dec(39)) return;
          let var_an = String(var_am[func_dec(42)] || func_dec(43))[func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]();
          let var_ao = state[func_dec(22)][func_dec(23)][var_an];
          if (!var_am[func_dec(46)]) {
            let var_ap = null;
            if (var_am[func_dec(47)] && Date[func_dec(0)]() > var_am[func_dec(47)]) {
              var_ap = func_dec(48) + new Date(var_am[func_dec(47)])[func_dec(50)]() + func_dec(49);
            } else if (var_ao && var_am[func_dec(51)] && usageTotalBytes(var_ao) >= limitReqToBytes(var_am[func_dec(51)])) {
              let var_aq = (usageTotalBytes(var_ao) / 1073741824)[func_dec(52)](2);
              let var_ar = (limitReqToBytes(var_am[func_dec(51)]) / 1073741824)[func_dec(52)](2);
              var_ap = func_dec(53) + var_aq + func_dec(54) + var_ar + func_dec(55);
            }
            if (var_ap) {
              var_am[func_dec(46)] = true;
              var_am[func_dec(56)] = var_ap;
              var_am[func_dec(57)] = Date[func_dec(0)]();
              var_al = true;
              func_f(var_ah, logActivity(var_ag, func_dec(58), func_dec(59) + var_am[func_dec(62)] + func_dec(60) + var_am[func_dec(42)] + func_dec(61) + var_ap + func_dec(43))[func_dec(13)](() => {}));
              if (state[func_dec(36)][func_dec(63)] && (state[func_dec(36)][func_dec(64)] || state[func_dec(36)][func_dec(65)])) {
                const var_as = func_dec(66) + var_am[func_dec(62)] + func_dec(67) + var_am[func_dec(42)] + func_dec(68) + var_ap + func_dec(43);
                const var_at = state[func_dec(36)][func_dec(64)] || state[func_dec(36)][func_dec(65)];
                func_f(var_ah, fetchT(func_dec(69) + state[func_dec(36)][func_dec(63)] + func_dec(70), {
                  [func_dec(71)]: func_dec(72),
                  [func_dec(73)]: {
                    [func_dec(74)]: func_dec(75)
                  },
                  [func_dec(76)]: JSON[func_dec(77)]({
                    [func_dec(78)]: var_at,
                    [func_dec(79)]: var_as,
                    [func_dec(80)]: func_dec(81)
                  })
                })[func_dec(13)](() => {}));
              }
            }
          }
        });
      }
      if (var_al) {
        func_g(var_ah, func_dec(82), () => cachedD1Put(var_ag, func_dec(83), JSON[func_dec(77)](state[func_dec(36)])));
      }
      func_g(var_ah, func_dec(84), () => cachedD1Put(var_ag, func_dec(85), JSON[func_dec(77)](state[func_dec(22)])));
    }
  }
}
export { func_i as trackUsage };
async function func_j(var_au, var_av, var_aw) {
  const [var_ax, var_ay] = Object[func_dec(86)](new WebSocketPair());
  var_ay[func_dec(87)]();
  var_ay[func_dec(88)] = func_dec(89);
  func_k(var_ay, var_au, var_av, var_aw);
  return new Response(null, {
    [func_dec(90)]: 101,
    [func_dec(91)]: var_ax
  });
}
export { func_j as processTelemetryStream };
async function func_k(var_az, var_ba, var_bb, var_bc) {
  state[func_dec(92)]++;
  state[func_dec(93)]++;
  let var_bd = 0;
  let var_be = 0;
  let var_bf = null;
  let var_bg = false;
  let var_bh = 0;
  let var_bi = 0;
  let var_bj = null;
  let var_bk = false;
  let var_bl = null;
  let var_bm = null;
  let var_bn = null;
  let var_bo = true;
  let var_bp = Promise[func_dec(15)]();
  let var_bq = false;
  let var_br = false;
  const func_l = () => {
    if (var_br) return;
    var_br = true;
    try {
      if (var_az && typeof var_az[func_dec(10)] === func_dec(11)) var_az[func_dec(10)]();
    } catch (var_bs) {}
  };
  const func_m = (var_bt, var_bu) => {
    if (!var_bt) return;
    try {
      func_i(var_bt, var_bu, var_ba, var_bb);
    } catch (var_bv) {}
  };
  const func_n = var_bw => {
    if (var_bq) return;
    var_bq = true;
    const var_bx = var_bm;
    var_bm = null;
    if (var_bx) func_c(var_bx);
    const var_by = var_bn;
    var_bn = null;
    if (var_by) func_d(var_by);
    const var_bz = var_bl;
    var_bl = null;
    if (var_bz) func_b(var_bz);
    func_l();
    state[func_dec(92)] = Math[func_dec(94)](0, (Number(state[func_dec(92)]) || 0) - 1);
    state[func_dec(93)] = Math[func_dec(94)](0, (Number(state[func_dec(93)]) || 0) - 1);
    if (var_bj && var_bk) {
      var_bk = false;
      try {
        let var_cb = state[func_dec(95)][func_dec(1)](var_bj) || 0;
        if (var_cb > 0) state[func_dec(95)][func_dec(4)](var_bj, var_cb - 1);
      } catch (var_cc) {}
    }
    const var_ca = var_bd + var_be;
    var_bd = 0;
    var_be = 0;
    if (var_bj && var_ca > 0) {
      func_m(var_bj, var_ca);
    }
  };
  var_az[func_dec(96)](func_dec(10), () => func_n(func_dec(97)));
  var_az[func_dec(96)](func_dec(98), () => func_n(func_dec(99)));
  var_az[func_dec(96)](func_dec(100), var_cd => {
    if (var_bq) return;
    const var_ce = var_cd[func_dec(102)]?.[func_dec(101)] || 0;
    var_bh += var_ce;
    var_bi++;
    if (var_bh > UPSTREAM_QUEUE_MAX_BYTES || var_bi > UPSTREAM_QUEUE_MAX_ITEMS) {
      func_n(func_dec(103));
      return;
    }
    var_bp = var_bp[func_dec(17)](async () => {
      if (var_bq) return;
      var_bh = Math[func_dec(94)](0, var_bh - var_ce);
      var_bi = Math[func_dec(94)](0, var_bi - 1);
      try {
        if (var_bo) {
          var_bo = false;
          const var_cf = await func_o(var_cd[func_dec(102)], var_bc);
          if (var_cf && !var_bq) {
            try {
              var_az[func_dec(104)](new Uint8Array([0, 0]));
            } catch (var_cg) {
              func_n(func_dec(105));
            }
          }
        } else if (var_bm && !var_bq) {
          try {
            await func_h(var_bl, var_bm, var_cd[func_dec(102)], UPSTREAM_WRITE_TIMEOUT_MS);
          } catch (var_ch) {
            func_n(func_dec(106));
            return;
          }
          var_bd += var_cd[func_dec(102)]?.[func_dec(101)] || 0;
        }
      } catch (var_ci) {
        func_n(func_dec(107));
      }
    })[func_dec(13)](() => func_n(func_dec(108)));
  });
  async function func_o(var_cj, var_ck) {
    const var_cl = new Uint8Array(var_cj);
    let var_cm = func_dec(43),
      var_cn = 0,
      var_co = 0,
      var_cp = false,
      var_cq = null;
    if (var_cl[0] === 0x00) {
      var_cp = true;
      let var_cv = Array[func_dec(111)](var_cl[func_dec(112)](1, 17))[func_dec(110)](var_de => var_de[func_dec(114)](16)[func_dec(113)](2, func_dec(115)))[func_dec(109)](func_dec(43));
      let var_cw = lookupConfigEntry(var_cv);
      if (var_cw) {
        var_bj = var_cw[func_dec(116)][func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]();
        var_cq = getAllProfiles()[func_dec(117)](var_df => var_df[func_dec(42)][func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]() === var_bj);
        if (!var_cq) {
          func_n(func_dec(118));
          return false;
        }
        if (var_cw[func_dec(119)]) var_cq = {
          ...var_cq,
          [func_dec(120)]: var_cw[func_dec(119)]
        };
      } else {
        let var_dg = decodeConfigUuid(var_cv);
        if (var_dg) {
          var_cq = getAllProfiles()[func_dec(117)](var_dh => var_dh[func_dec(42)][func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]()[func_dec(121)](var_dg[func_dec(122)]));
          if (var_cq && var_dg[func_dec(123)] >= 0) {
            const var_di = getEffectivePips(var_cq);
            if (var_di[func_dec(37)] > 0) {
              const var_dj = var_dg[func_dec(123)] % var_di[func_dec(37)];
              var_cq = {
                ...var_cq,
                [func_dec(120)]: var_di[var_dj]
              };
            }
          }
        }
        if (!var_cq) {
          var_cq = getAllProfiles()[func_dec(117)](var_dk => var_dk[func_dec(42)][func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]() === var_cv);
        }
        if (!var_cq) {
          func_n(func_dec(118));
          return false;
        }
        var_bj = var_cq[func_dec(42)][func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]();
      }
      func_m(var_bj, 0);
      let var_cx = state[func_dec(95)][func_dec(1)](var_bj) || 0;
      if (var_cq && var_cq[func_dec(124)] && var_cx >= var_cq[func_dec(124)]) {
        func_n(func_dec(125));
        return var_cp;
      }
      state[func_dec(95)][func_dec(4)](var_bj, var_cx + 1);
      var_bk = true;
      let var_cy = state[func_dec(126)][func_dec(1)](var_bj) || {
        [func_dec(127)]: 0,
        [func_dec(128)]: 0
      };
      var_cy[func_dec(127)]++;
      var_cy[func_dec(128)] = Date[func_dec(0)]();
      state[func_dec(126)][func_dec(4)](var_bj, var_cy);
      const var_cz = var_cl[17];
      const var_da = 18 + var_cz + 1;
      var_cn = new DataView(var_cj[func_dec(112)](var_da, var_da + 2))[func_dec(129)](0);
      const var_db = var_cl[var_da + 2];
      let var_dc = var_da + 3,
        var_dd = 0;
      if (var_db === 1) {
        var_dd = 4;
        var_cm = var_cl[func_dec(112)](var_dc, var_dc + var_dd)[func_dec(109)](func_dec(130));
      } else if (var_db === 2) {
        var_dd = var_cl[var_dc];
        var_dc++;
        var_cm = new TextDecoder()[func_dec(131)](var_cl[func_dec(112)](var_dc, var_dc + var_dd));
      } else if (var_db === 3) {
        var_dd = 16;
        const var_dl = new DataView(var_cj[func_dec(112)](var_dc, var_dc + var_dd));
        var_cm = Array[func_dec(111)]({
          [func_dec(37)]: 8
        }, (var_dm, var_dn) => var_dl[func_dec(129)](var_dn * 2)[func_dec(114)](16))[func_dec(109)](func_dec(132));
      }
      var_co = var_dc + var_dd;
    } else {
      let var_do = var_cj[func_dec(101)];
      for (let var_dw = 0; var_dw < var_cj[func_dec(101)]; var_dw++) {
        if (var_cl[var_dw] === 0x0d && var_cl[var_dw + 1] === 0x0a) {
          var_do = var_dw;
          break;
        }
      }
      let var_dp = new TextDecoder()[func_dec(131)](var_cl[func_dec(112)](0, var_do));
      let var_dq = lookupConfigEntry(var_dp);
      if (var_dq) {
        var_bj = var_dq[func_dec(116)][func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]();
        var_cq = getAllProfiles()[func_dec(117)](var_dx => var_dx[func_dec(42)][func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]() === var_bj);
        if (!var_cq) {
          func_n(func_dec(118));
          return false;
        }
        if (var_dq[func_dec(119)]) var_cq = {
          ...var_cq,
          [func_dec(120)]: var_dq[func_dec(119)]
        };
      } else {
        var_cq = getAllProfiles()[func_dec(117)](var_dy => getTrojanHash(var_dy[func_dec(42)]) === var_dp);
        if (!var_cq) {
          func_n(func_dec(118));
          return false;
        }
        var_bj = var_cq[func_dec(42)][func_dec(41)](new RegExp(func_dec(44), func_dec(45)), func_dec(43))[func_dec(40)]();
        if (var_ck >= 0) {
          const var_dz = getEffectivePips(var_cq);
          if (var_dz[func_dec(37)] > 0) {
            var_cq = {
              ...var_cq,
              [func_dec(120)]: var_dz[var_ck % var_dz[func_dec(37)]]
            };
          }
        }
      }
      func_m(var_bj, 0);
      let var_dr = state[func_dec(95)][func_dec(1)](var_bj) || 0;
      if (var_cq && var_cq[func_dec(124)] && var_dr >= var_cq[func_dec(124)]) {
        func_n(func_dec(125));
        return var_cp;
      }
      state[func_dec(95)][func_dec(4)](var_bj, var_dr + 1);
      var_bk = true;
      let var_ds = state[func_dec(126)][func_dec(1)](var_bj) || {
        [func_dec(127)]: 0,
        [func_dec(128)]: 0
      };
      var_ds[func_dec(127)]++;
      var_ds[func_dec(128)] = Date[func_dec(0)]();
      state[func_dec(126)][func_dec(4)](var_bj, var_ds);
      let var_dt = var_do + 3;
      let var_du = var_cl[var_dt];
      var_dt++;
      let var_dv = 0;
      if (var_du === 1) {
        var_dv = 4;
        var_cm = var_cl[func_dec(112)](var_dt, var_dt + var_dv)[func_dec(109)](func_dec(130));
      } else if (var_du === 3) {
        var_dv = var_cl[var_dt];
        var_dt++;
        var_cm = new TextDecoder()[func_dec(131)](var_cl[func_dec(112)](var_dt, var_dt + var_dv));
      } else if (var_du === 4) {
        var_dv = 16;
        const var_ea = new DataView(var_cj[func_dec(112)](var_dt, var_dt + var_dv));
        var_cm = Array[func_dec(111)]({
          [func_dec(37)]: 8
        }, (var_eb, var_ec) => var_ea[func_dec(129)](var_ec * 2)[func_dec(114)](16))[func_dec(109)](func_dec(132));
      }
      var_dt += var_dv;
      var_cn = new DataView(var_cj[func_dec(112)](var_dt, var_dt + 2))[func_dec(129)](0);
      var_co = var_dt + 4;
    }
    let var_cr = new RegExp(func_dec(134), func_dec(43))[func_dec(133)](var_cm) || new RegExp(func_dec(135), func_dec(43))[func_dec(133)](var_cm);
    let var_cs = var_cm;
    let var_ct = false;
    try {
      if (var_cr) var_ct = isAiDomain(var_cm);else if (var_cn === 443 && var_co < var_cj[func_dec(101)]) {
        var_ct = isAiDomain(sniffSniFromHello(var_cj[func_dec(112)](var_co)));
      }
    } catch (var_ed) {}
    if (var_cr && state[func_dec(36)][func_dec(136)]) {
      try {
        const var_ee = new URL(state[func_dec(36)][func_dec(136)]);
        var_ee[func_dec(137)][func_dec(4)](func_dec(62), var_cm);
        var_ee[func_dec(137)][func_dec(4)](func_dec(138), func_dec(139));
        let var_ef = await fetchT(var_ee[func_dec(114)](), {
          [func_dec(73)]: {
            [func_dec(87)]: func_dec(140)
          }
        });
        let var_eg = await var_ef[func_dec(141)]();
        if (var_eg[func_dec(142)] && var_eg[func_dec(142)][func_dec(37)] > 0) var_cs = var_eg[func_dec(142)][0][func_dec(102)];
      } catch (var_eh) {}
    }
    if (var_bq) return var_cp;
    try {
      const var_ei = connect({
        [func_dec(143)]: var_cs,
        [func_dec(144)]: var_cn
      });
      var_bl = var_ei;
      try {
        if (var_ei[func_dec(145)] && typeof var_ei[func_dec(145)][func_dec(13)] === func_dec(11)) {
          var_ei[func_dec(145)][func_dec(13)](() => {});
        }
      } catch (var_ej) {}
      await withDeadline(var_ei[func_dec(146)], TCP_OPEN_TIMEOUT_MS, () => func_b(var_ei), func_dec(147));
      if (var_bq) {
        func_b(var_ei);
        if (var_bl === var_ei) var_bl = null;
        return var_cp;
      }
      var_bf = null;
      var_bg = false;
    } catch {
      func_b(var_bl);
      var_bl = null;
      let var_ek = [];
      if (var_cq && var_cq[func_dec(120)]) {
        var_ek = var_cq[func_dec(120)][func_dec(29)](new RegExp(func_dec(149), func_dec(43)))[func_dec(110)](var_ep => var_ep[func_dec(150)]())[func_dec(148)](Boolean);
      }
      if (var_ek[func_dec(37)] === 0 && state[func_dec(36)][func_dec(151)]) {
        var_ek = state[func_dec(36)][func_dec(151)][func_dec(29)](new RegExp(func_dec(149), func_dec(43)))[func_dec(110)](var_eq => var_eq[func_dec(150)]())[func_dec(148)](Boolean);
      }
      if (var_ek[func_dec(37)] === 0 && state[func_dec(36)][func_dec(152)]) {
        var_ek = state[func_dec(36)][func_dec(152)][func_dec(29)](new RegExp(func_dec(149), func_dec(43)))[func_dec(110)](var_er => var_er[func_dec(150)]())[func_dec(148)](Boolean);
      }
      let var_el = 0;
      let var_em = false;
      try {
        if (var_ct) {
          const var_es = orderAiFirstTokens(var_ek);
          if (var_es[func_dec(153)]) {
            var_ek = var_es[func_dec(154)];
            var_em = true;
          }
        }
      } catch (var_et) {}
      if (var_ek[func_dec(37)] > 1 && !var_em) {
        let var_eu = 0;
        let var_ev = var_cq ? var_cq[func_dec(42)] : func_dec(43);
        for (let var_ew = 0; var_ew < var_ev[func_dec(37)]; var_ew++) {
          var_eu = var_ev[func_dec(155)](var_ew) + ((var_eu << 5) - var_eu);
        }
        var_el = Math[func_dec(156)](var_eu) % var_ek[func_dec(37)];
      }
      let var_en = false;
      let var_eo = filterQuarantinedRelays(var_ek);
      try {
        if (var_ct && var_eo[func_dec(37)] > 1) var_eo = filterAiQuarantinedTokens(var_eo);
      } catch (var_ex) {}
      for (let var_ey = 0; var_ey < Math[func_dec(157)](var_eo[func_dec(37)], 3); var_ey++) {
        if (var_bq) return var_cp;
        let var_ez = (var_el + var_ey) % var_eo[func_dec(37)];
        let var_fa = var_eo[var_ez];
        const var_fb = relayKeyOf(var_fa);
        let var_fc = null;
        try {
          const [var_fd, var_fe] = var_fa[func_dec(29)](func_dec(132));
          const var_ff = var_fe ? var_fe[func_dec(29)](func_dec(158))[0][func_dec(150)]() : var_fe;
          const var_fg = var_fb && var_fb[func_dec(159)] ? var_fb[func_dec(159)] : var_fd;
          var_fc = connect({
            [func_dec(143)]: var_fg,
            [func_dec(144)]: var_ff ? Number(var_ff) : var_cn
          });
          var_bl = var_fc;
          try {
            if (var_fc[func_dec(145)] && typeof var_fc[func_dec(145)][func_dec(13)] === func_dec(11)) {
              var_fc[func_dec(145)][func_dec(13)](() => {});
            }
          } catch (var_fh) {}
          await withDeadline(var_fc[func_dec(146)], TCP_OPEN_TIMEOUT_MS, () => func_b(var_fc), func_dec(160));
          if (var_bq) {
            func_b(var_fc);
            if (var_bl === var_fc) var_bl = null;
            return var_cp;
          }
          var_en = true;
          var_bg = false;
          var_bf = var_fb ? {
            [func_dec(159)]: var_fb[func_dec(159)],
            [func_dec(144)]: var_fb[func_dec(144)],
            [func_dec(161)]: var_ct
          } : null;
          break;
        } catch (var_fi) {
          func_b(var_fc || var_bl);
          if (!var_fc || var_bl === var_fc) var_bl = null;
          if (var_fb) {
            try {
              if (var_ct) recordAiFailure(var_fb[func_dec(159)], var_fb[func_dec(144)]);else recordRelayFailure(var_fb[func_dec(159)], var_fb[func_dec(144)]);
            } catch (var_fj) {}
          }
        }
      }
      if (!var_en) {
        func_n(func_dec(162));
        return var_cp;
      }
    }
    if (var_bq || !var_bl) {
      func_n(func_dec(163));
      return var_cp;
    }
    var_bm = var_bl[func_dec(165)][func_dec(164)]();
    if (var_co < var_cj[func_dec(101)]) {
      let var_fk = var_cj[func_dec(112)](var_co);
      try {
        await func_h(var_bl, var_bm, var_fk, TCP_WRITE_TIMEOUT_MS);
      } catch (var_fl) {
        func_n(func_dec(166));
        return var_cp;
      }
      var_bd += var_fk[func_dec(101)] || 0;
    }
    if (var_bq) return var_cp;
    const var_cu = var_bl;
    if (var_cu[func_dec(145)] && typeof var_cu[func_dec(145)][func_dec(17)] === func_dec(11)) {
      try {
        var_cu[func_dec(145)][func_dec(17)](() => func_n(func_dec(167)), () => func_n(func_dec(168)));
      } catch (var_fm) {}
    }
    (async () => {
      let var_fn = null;
      try {
        var_fn = var_cu[func_dec(170)][func_dec(169)]();
        if (var_bq) {
          func_d(var_fn);
          return;
        }
        var_bn = var_fn;
        while (!var_bq) {
          const {
            [func_dec(171)]: var_fo,
            [func_dec(172)]: var_fp
          } = await var_fn[func_dec(173)]();
          if (var_fo || var_bq) break;
          try {
            var_be += var_fp?.[func_dec(101)] || 0;
            const var_fq = var_fp && var_fp[func_dec(101)] || 0;
            if (var_fq > 0 && var_bf && !var_bg) {
              var_bg = true;
              try {
                recordRelaySuccess(var_bf[func_dec(159)], var_bf[func_dec(144)], true);
              } catch (var_fr) {}
              try {
                if (var_bf[func_dec(161)]) recordAiSuccess(var_bf[func_dec(159)], var_bf[func_dec(144)]);
              } catch (var_fs) {}
            }
          } catch (var_ft) {}
          try {
            if (var_bq) break;
            var_az[func_dec(104)](var_fp);
          } catch (var_fu) {
            break;
          }
        }
      } catch (var_fv) {} finally {
        if (var_fn) {
          if (var_bn === var_fn) {
            var_bn = null;
            func_d(var_fn);
          }
          func_e(var_fn);
        }
        func_n(func_dec(174));
      }
    })()[func_dec(13)](() => func_n(func_dec(175)));
    return var_cp;
  }
}
export { func_k as startDataPipe };