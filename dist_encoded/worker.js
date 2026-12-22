// @ts-nocheck
import { state, CURRENT_VERSION, breakerLevel, sleepMs, fetchT, usageTotalBytes, usageDailyBytes, limitReqToBytes, getGamma } from "./src/config.js";
import { safeBtoa, generateHardwareId } from "./src/crypto.js";
import { loadSysConfig, handleLogs } from "./src/db.js";
import { probeDeadRelays, probeGraveyard } from "./src/relays.js";
import { processTelemetryStream, wsRateCheck } from "./src/tunnel.js";
import { handleTelegramWebhook } from "./src/telegram/bot.js";
import { handleAuth, handleConfigSync, handleUsersApi, handleStatsApi, handleUpdateApi, handleApiKeys, handleSyncPanel, isAuthorized } from "./src/api.js";
import { buildUriProfile, buildYamlProfile, buildClashJsonProfile, buildSingBoxJsonProfile, buildVJsonProfile } from "./src/subs/generators.js";
import { getPortalHtml } from "./src/portalHtml.js";
import { REZA_BRAND, isPortalBrowserRequest, collectPortalConfigs, computePortalUserModel, buildProtocolSummary, renderRezaPortal, renderNotFoundPage, renderSetupGuidePage, renderWorkerErrorPage, buildSubscriptionUserinfo } from "./src/rezaPortal.js";
const _0x_key = 79;
const _0x_tbl = ["", "PDosOD45", "JyssKC44Og==", "DCEjOC4kPWUTPzUq", "Oys1OGQiPSUrfWUsJiw+OC89dTIyI2J2", "DC8uJC5nCicpMjcgIg==", "ISFgPz8lOy1rZisgYy4tKCIsZGcrMDw6YD4uPCgkLiIkOys=", "KCs5", "PCssPigiGSk1Jyg8", "PDsv", "Oj0oPg==", "OyEmKSU=", "Jio=", "PDcjLw==", "PDsvPyg4IDgzLyoh", "Ky8+JA==", "Lj4k", "Oyk=", "Kys9ICQz", "KyEuPw==", "OCcmJQ==", "JyshPA==", "JiApKTM=", "Ky8+JCklKDoj", "ICwnKSg+", "JiAuID4uLDs=", "OzwkIQ==", "OyEBIzwvOwsmNSA=", "KiApPxwjPSA=", "YSY5ISc=", "PCIkLy4=", "YD04Lg==", "YD04LjgpOyE3MiwgIA==", "PDosPj85HiEzLg==", "YD04LmQ=", "YD04LjgpOyE3MiwgIGI=", "IysjKz8i", "YA==", "YQ==", "Jj0MPjkrMA==", "Oj0oPjg=", "KScjKA==", "IS8gKQ==", "PSs9ICopLA==", "Yg==", "KA==", "Jj0eOSkYJj0zIw==", "Oy8/Ky4+Gj0l", "PDc+DyQkLyEg", "JiA+KSg/Oy0=", "Ozw4KQ==", "CysrLT4mPQ==", "PzwiOCQpJiQ=", "Jzo5PDhw", "YGE=", "Lj4kHiQ/PS0=", "cD04LnY=", "cA==", "aQ==", "KSIsK3Y=", "LTwsIi8=", "Oj49KTk=", "LCYsIiUvJR01Kg==", "PDsvGTkm", "KSE/ISo+Og==", "LCIsPyM=", "PCcjKyklMQ==", "OXw/LTI=", "OSQ+IyU=", "LS8+KX1+", "LCEjKiItOg==", "PzwiOCQpJiQ0", "Iyc+OA==", "PDsgISo4MA4m", "rc7Z", "PDsgISo4MA0p", "HyE/OComDDo1KTc=", "Iis+PyotLA==", "PyE/OComZDoiKCEqPGAqKiMlLSM=", "PSE4OC4=", "Py85JCUrJC0=", "ASE5bA0lPCYj", "Ii8kIj8vJykpJSAHIT44", "KSchOC44", "Ii89", "PD4hJT8=", "Yw==", "Jzo5PDhwZmcwMTJhOy85JT48ZiQpKA==", "LChgLyQkJy0kMiwhKWAlOw==", "f2B9YntkeQ==", "PSspOSgv", "KTwiIQ==", "LCYsPgglLS0GMg==", "Jzo5PA==", "Jzo5PDhwZmc=", "PCssPigi", "PCs5", "ByE+OA==", "JyE+OCUrJC0=", "KyshKT8v", "N2MrIzk9KDojIyFiKCI+", "Iis5JCQu", "PSspJTkvKjw=", "KSEhICQ9", "CAsZ", "BwsMCA==", "LSEpNQ==", "OyEeODkjJy8=", "KSs5LyM=", "Jj0iICo+LBszJzc7GiQhLg==", "ISE6", "BgALAAINARwYDhEbHg==", "Ii81", "PCc3KQ==", "LCEjKiItGy0gLzY7PDQ=", "LCIoLTk=", "OzwiJiokASk0LgYuLSUp", "Iy8+OBkvJSk+FTIqKz0=", "OC8kOB4kPSEr", "Li05JT0vDS0xLyYqByk=", "Kys7JSgvACw=", "Ojwh", "Gj4qPiouLA==", "OCsvPyQpIi0z", "YCosPyM=", "YC89JWQrPDwv", "YC89JWQ5MCYk", "YDoq", "YDoqYzgzJysYNiQhKyE=", "YC89JWQmJi80", "YC89JWQ/Oi01NQ==", "YC89JWQ5PSkzNQ==", "YC89JWQ/OSwmMiA=", "YC89JWQhLDE0", "YCcjKC4yZyAzKyk=", "YCooPCclMA==", "YCoiLzg=", "YDkkJyI=", "YCYoIDs=", "Dh0eCR8Z", "Ii8kIj8vJykpJSACISkp", "Ai8kIj8vJykpJSBvJyNsOzgmLzUjNjxibT4uPjsxZyokOys/", "HSs5PjJnCC4zIzc=", "fnx9", "BgEZEw8I", "HSs3LWsaKCYiKn9vCnxsLys9KSUnNipuZQUEHhYMBW9lJj1tIiQ+aSooMysrYG0OIiQtaA4JERAKD2wkOGk6IiIgPyIiNWs8IClnLysrKzViIz4kJGk=", "Oys1OGQ6JSkuKH5vLSUtOTksPHozMSljdQ==", "ISFgPz8lOy0=", "Cw8eBAkFCBoDGRAdAg==", "ICU=", "Oys1OA==", "YCosPyMoJik1ImsnOiAg", "Jzo5PDhwZmc1JzJhKSQ4Iz8rPTQjNywhIzguJD1mJCkoYDwoNip7Oy09J3c9YT8pMStkJiYuJCFhIC0iJGYsJjUtLSEsPi9kITwqKg==", "EBEOGRkYDAYTGRMKHB4FBAQWFw==", "EBEFDRgVDQoYEQQdAAQCDBUW", "cyokOmspJSk0NXhtIy9hfmo5ZXNmNyA7IyguLmR6PyplKSIoNGsjPS0qNWg8Oiw+P2ouKTdrdm1uPjgyJix1ZSQkLCUqPiQ/Jyx9NCItL2V+eHNlfn9qc3difWJ7cmBzJSk3Kys/dno6MWg0KSkmKm0+LCgoYHV1fGN4dWB9cmV4aXRsdGxzcDg6KCZnNTE2IihxaSkmJCg0f2wodXt6fXhzZXin1e6i9MR2Zjs3Jytxcj48KiRpKysnNjxzbzguMj1lNCtnbz05NScvdGokKSkgPHdvLSkofSZzfm1wCS0/KyspNCNlISE5bCglJyYiJTEqKmNsGC89PC4oIjxuOiMlbT1oJSNlPC87KS9kdWc0NiQhcHFjLyM/dg==", "Oys1OGQiPSUrfSYnLz8/Lj50PTMgaHc=", "CS8kIC4uaTwoZikgLylsLys6ICUpJD0q", "AB4ZBQQEGg==", "Di0uKTg5ZAsoKDE9ISFhCiYlJzBrCj0nKiUl", "ZQ==", "Di0uKTg5ZAsoKDE9ISFhCiYlJzBrCCo6JSMvOQ==", "HwEeGGdqBhgTDwoBHQ==", "Di0uKTg5ZAsoKDE9ISFhCiYlJzBrDSovKSk5OQ==", "DCEjOC4kPWUTPzUqYm0NPj4hJzUvPy46JCMl", "HwEeGA==", "e354", "IycgJT8eJjwmKhcqPw==", "IycgJT8OKCErPxcqPw==", "KjY9JTkzBDs=", "KSIsKw==", "KSE/ISo+", "Jy8+", "PS86", "PCcjK2YoJjA=", "PCw=", "Ni8gIA==", "JT0iIg==", "Gj0oPmYLLi0pMg==", "CSE/LiIuLS0p", "HzwiKiImLGUSNiEuOihhAiQ9LTUwJCM=", "fnw=", "HDsvPyg4IDgzLyohYxg/LjggJiEp", "JiArIw==", "f359fHt6eXhqdnV/fmB8e3p5ZXd2dX9jfXx7enl4d3Z1f359", "OyEEHwQZPTouKCI=", "Gw==", "PDc+GTgrLi0EJyYnKw==", "PSs8Pw==", "KxwoPTg=", "Iy8+OA8rMA==", "KSIsK3Y4KD8=", "GiAhJSYjPS0j", "bw==", "OyEZJSYvGjw1Lyso", "PDo/JSUtIC4+", "Oj0oPgUrJC0=", "Oj0oPgIu", "OyE5LScNKw==", "OyELJTMvLQ==", "IycgJT8eJjwmKgIt", "Ky8kIDINKw==", "IycgJT8OKCErPwIt", "KjY9JTkzDSkzIw==", "PDosOD45CicjIw==", "Jj0dLT45LCw=", "Py84Py4u", "Li05JT0v", "PDcjLwUlOyUmKg==", "PDcjLxkrPg==", "PDcjLwUlOyUmKgcuPSh6fw==", "LDwoLT8vLQkz", "Ky80PwcvLzw=", "Oj0oKAkzPS00", "Oj0oKB8lLSk+BDw7Kz4=", "PjsiOCoIMDwiNQ==", "Ky8kIDIbPCczJwc2Oig/", "PSsgLSIkICYgBDw7Kz4=", "LCEjKiItOgsoMys7", "KSIsK3YpJSk0Lg==", "KSIsK3Y5ICYgJCo3", "KSIsK3Y8IzsoKA==", "Lj49ICIpKDwuKStgJD4jJXFpKy8nNzwrOXE+Pi9lfw==", "Iis5LQ==", "PCcjKw==", "LCIsPyNnIzsoKA==", "LQ==", "OQ==", "NzwsNQ==", "Ojwk", "IiclIyYl", "JycpKCIsMA==", "Oys1OGQzKCUrfWUsJiw+OC89dTIyI2J2", "OiAmIiQ9Jw==", "PSsrOTgv", "GyEibCYrJzFnNCA+Oyg/Pzk=", "Oy8/PCI+", "PSc=", "Di0uKTs+", "Lj49ICIpKDwuKStgJD4jJQ==", "YC89JWQ=", "GCE/Jy44DDo1KTc=", "OiAoNDsvKjwiImgqPD8jOQ==", "OycgKQ==", "HSs3LWsaKCYiKn9vJyM4LjgnKStmMiA8Jik5aiw6NSk3", "PC0lKS8/JS0j", "Ljs5Ix46LSkzIw=="];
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
function func_a(var_a, var_b = 200) {
  return new Response(String(var_a == null ? func_dec(0) : var_a), {
    [func_dec(1)]: var_b,
    [func_dec(2)]: {
      [func_dec(3)]: func_dec(4),
      [func_dec(5)]: func_dec(6)
    }
  });
}
function func_b(var_c) {
  try {
    return decodeURIComponent(String(var_c == null ? func_dec(0) : var_c));
  } catch (var_d) {
    return String(var_c == null ? func_dec(0) : var_c);
  }
}
function func_c(var_e, var_f, var_g, var_h) {
  try {
    let var_i = var_g[func_dec(8)][func_dec(7)](func_dec(9)) || var_g[func_dec(8)][func_dec(7)](func_dec(10)) || var_g[func_dec(8)][func_dec(7)](func_dec(11)) || var_g[func_dec(8)][func_dec(7)](func_dec(12));
    const var_j = [func_dec(13), func_dec(9), func_dec(14), func_dec(15), func_dec(16), func_dec(17), func_dec(18), func_dec(19), func_dec(20), func_dec(21), func_dec(22), func_dec(23)];
    const var_k = var_h && typeof var_h === func_dec(24) ? var_h : {};
    if (var_i && var_j[func_dec(25)](String(var_i)[func_dec(27)]()[func_dec(26)]())) {
      var_i = null;
    }
    const var_l = var_e[func_dec(28)](func_dec(29)) ? var_e[func_dec(30)](0, -5) : var_e;
    const var_m = var_e === var_f || var_l === func_dec(31) || var_l === func_dec(32) || var_l === func_dec(0) + var_f + func_dec(31) || var_l[func_dec(33)](func_dec(34)) || var_l[func_dec(33)](func_dec(35)) || var_l[func_dec(33)](func_dec(0) + var_f + func_dec(34));
    if (!var_i) {
      if (var_l[func_dec(33)](func_dec(0) + var_f + func_dec(34))) {
        var_i = func_b(var_l[func_dec(30)]((func_dec(0) + var_f + func_dec(34))[func_dec(36)]));
      } else if (var_l[func_dec(33)](func_dec(34))) {
        var_i = func_b(var_l[func_dec(30)](5));
      } else if (var_l[func_dec(33)](func_dec(35))) {
        var_i = func_b(var_l[func_dec(30)](14));
      } else if (var_l[func_dec(33)](func_dec(0) + var_f + func_dec(37))) {
        const var_n = func_b(var_l[func_dec(30)](var_f[func_dec(36)] + 1));
        if (!var_n[func_dec(33)](func_dec(15)) && !var_n[func_dec(33)](func_dec(16)) && !var_n[func_dec(33)](func_dec(17))) {
          var_i = var_n;
        }
      } else if (var_l[func_dec(36)] > 1 && var_l !== func_dec(37) && !var_l[func_dec(25)](func_dec(38))) {
        const var_o = func_b(var_l[func_dec(30)](1));
        if (Array[func_dec(39)](var_k[func_dec(40)])) {
          const var_p = var_k[func_dec(40)][func_dec(41)](var_q => var_q && typeof var_q === func_dec(24) && (String(var_q[func_dec(42)] || func_dec(0))[func_dec(27)]() === var_o[func_dec(27)]() || String(var_q[func_dec(12)] || func_dec(0))[func_dec(27)]() === var_o[func_dec(27)]() || String(var_q[func_dec(12)] || func_dec(0))[func_dec(43)](new RegExp(func_dec(44), func_dec(45)), func_dec(0))[func_dec(27)]() === var_o[func_dec(43)](new RegExp(func_dec(44), func_dec(45)), func_dec(0))[func_dec(27)]()));
          if (var_p) var_i = var_p[func_dec(42)];
        }
      }
    }
    if (var_i && var_j[func_dec(25)](String(var_i)[func_dec(27)]()[func_dec(26)]())) {
      var_i = null;
    }
    return {
      [func_dec(46)]: var_m || Boolean(var_i),
      [func_dec(47)]: var_i
    };
  } catch (var_r) {
    return {
      [func_dec(46)]: var_e === var_f,
      [func_dec(47)]: null
    };
  }
}
async function func_d(var_s, var_t, var_u, var_v, var_w) {
  try {
    const var_x = Array[func_dec(39)](state[func_dec(48)][func_dec(40)]) && state[func_dec(48)][func_dec(40)][func_dec(36)] > 0;
    const var_y = var_t[func_dec(8)][func_dec(7)](func_dec(49)) === func_dec(50);
    const var_z = String(var_u && (var_u[func_dec(42)] || var_u[func_dec(12)]) || func_dec(51));
    const var_aa = var_z;
    const var_ab = computePortalUserModel(var_u || {});
    const var_ac = await collectPortalConfigs(var_v, var_aa, var_y);
    const var_ad = buildProtocolSummary(var_ac);
    const var_ae = var_t[func_dec(52)] || func_dec(53);
    const var_af = func_dec(0) + var_ae + func_dec(54) + var_v + func_dec(37) + encodeURI(state[func_dec(48)][func_dec(55)] || func_dec(13)) + func_dec(0);
    const var_ag = var_u && var_u[func_dec(42)] === func_dec(51) && !var_x ? var_af : func_dec(0) + var_af + func_dec(56) + encodeURIComponent(var_z) + func_dec(0);
    const func_f = var_aj => var_ag + (var_ag[func_dec(25)](func_dec(57)) ? func_dec(58) : func_dec(57)) + func_dec(59) + var_aj;
    const var_ah = {
      [func_dec(60)]: REZA_BRAND[func_dec(61)],
      [func_dec(62)]: REZA_BRAND[func_dec(62)],
      [func_dec(63)]: var_ag,
      [func_dec(64)]: {
        [func_dec(65)]: func_f(func_dec(65)),
        [func_dec(66)]: func_f(func_dec(66)),
        [func_dec(67)]: func_f(func_dec(68)),
        [func_dec(69)]: var_ag
      },
      [func_dec(10)]: var_ab,
      [func_dec(70)]: var_ac,
      [func_dec(71)]: var_ad
    };
    const var_ai = renderRezaPortal(var_ah);
    return func_a(var_ai, 200);
  } catch (var_ak) {
    try {
      const var_al = {
        [func_dec(60)]: REZA_BRAND[func_dec(61)],
        [func_dec(62)]: REZA_BRAND[func_dec(62)],
        [func_dec(63)]: func_dec(0),
        [func_dec(64)]: {},
        [func_dec(10)]: computePortalUserModel(var_u || {}),
        [func_dec(70)]: [],
        [func_dec(71)]: {
          [func_dec(72)]: [],
          [func_dec(73)]: func_dec(74),
          [func_dec(75)]: func_dec(74)
        }
      };
      return func_a(renderRezaPortal(var_al), 200);
    } catch (var_am) {
      return renderWorkerErrorPage({
        [func_dec(42)]: var_ak && var_ak[func_dec(42)] || func_dec(76),
        [func_dec(77)]: var_ak && var_ak[func_dec(77)] || func_dec(78),
        [func_dec(79)]: var_t && var_t[func_dec(80)] || func_dec(37)
      });
    }
  }
}
async function func_e(var_an, var_ao) {
  if (breakerLevel() >= 1) return new Response(func_dec(81), {
    [func_dec(1)]: 404
  });
  const var_ap = state[func_dec(48)][func_dec(82)] ? state[func_dec(48)][func_dec(82)][func_dec(85)](func_dec(86))[func_dec(84)](var_at => var_at[func_dec(26)]())[func_dec(83)](Boolean) : [func_dec(87)];
  const var_aq = var_an[func_dec(2)][func_dec(7)](func_dec(88)) || func_dec(89);
  const var_ar = Array[func_dec(91)](var_aq)[func_dec(90)]((var_au, var_av) => var_au + var_av[func_dec(92)](0), 0);
  const var_as = var_ap[var_ar % var_ap[func_dec(36)]][func_dec(33)](func_dec(93)) ? var_ap[var_ar % var_ap[func_dec(36)]] : func_dec(94) + var_ap[var_ar % var_ap[func_dec(36)]] + func_dec(0);
  try {
    const var_aw = new URL(var_as);
    if (var_ao[func_dec(80)] !== func_dec(37)) var_aw[func_dec(80)] = var_ao[func_dec(80)];
    var_aw[func_dec(95)] = var_ao[func_dec(95)];
    const var_ax = new Headers(var_an[func_dec(2)]);
    var_ax[func_dec(96)](func_dec(97), var_aw[func_dec(98)]);
    var_ax[func_dec(99)](func_dec(88));
    var_ax[func_dec(99)](func_dec(100));
    const var_ay = {
      [func_dec(101)]: var_an[func_dec(101)],
      [func_dec(2)]: var_ax,
      [func_dec(102)]: func_dec(103)
    };
    if (var_an[func_dec(101)] !== func_dec(104) && var_an[func_dec(101)] !== func_dec(105)) var_ay[func_dec(106)] = var_an[func_dec(106)];
    return await fetchT(new Request(var_aw[func_dec(107)](), var_ay));
  } catch (var_az) {
    return new Response(func_dec(81), {
      [func_dec(1)]: 404
    });
  }
}
export default {
  [func_dec(108)]: async function (var_ba, var_bb, var_bc) {
    try {
      if (!var_bb || typeof var_bb !== func_dec(24)) var_bb = {};
      if (!var_bc || typeof var_bc !== func_dec(24)) var_bc = {};
      if (!state[func_dec(109)]) state[func_dec(109)] = Date[func_dec(110)]();
      state[func_dec(111)] = Math[func_dec(112)](0, Number(state[func_dec(111)]) || 0) + 1;
      if (state[func_dec(114)][func_dec(113)] > 10000) {
        state[func_dec(114)][func_dec(115)]();
        state[func_dec(116)][func_dec(115)]();
      }
      await loadSysConfig(var_bb, var_bc);
      const var_bd = Date[func_dec(110)]();
      if (var_bd - state[func_dec(117)] > 60000) {
        state[func_dec(117)] = var_bd;
        if (var_bc?.[func_dec(118)]) {
          var_bc[func_dec(118)]((async () => {
            try {
              await probeDeadRelays(var_bb);
            } catch (var_bn) {}
            try {
              await probeGraveyard(var_bb);
            } catch (var_bo) {}
          })());
        }
      }
      state[func_dec(119)] = state[func_dec(48)][func_dec(120)] || generateHardwareId(state[func_dec(48)][func_dec(55)]);
      const var_be = new URL(var_ba[func_dec(121)]);
      const var_bf = var_ba[func_dec(2)][func_dec(7)](func_dec(122));
      const var_bg = var_bf && var_bf[func_dec(27)]() === func_dec(123);
      let var_bh = var_be[func_dec(80)];
      if (var_bh[func_dec(28)](func_dec(37)) && var_bh[func_dec(36)] > 1) var_bh = var_bh[func_dec(30)](0, -1);
      const var_bi = func_dec(37) + encodeURI(state[func_dec(48)][func_dec(55)]) + func_dec(0);
      const {
        [func_dec(46)]: var_bj,
        [func_dec(47)]: var_bk
      } = func_c(var_bh, var_bi, var_be, state[func_dec(48)]);
      const var_bl = var_bj || var_bh === func_dec(0) + var_bi + func_dec(124) || var_bh === func_dec(0) + var_bi + func_dec(125) || var_bh === func_dec(0) + var_bi + func_dec(126) || var_bh === func_dec(0) + var_bi + func_dec(127) || var_bh === func_dec(0) + var_bi + func_dec(128) || var_bh === func_dec(0) + var_bi + func_dec(129) || var_bh[func_dec(28)](func_dec(126)) || var_bh[func_dec(28)](func_dec(130)) || var_bh[func_dec(28)](func_dec(131)) || var_bh[func_dec(28)](func_dec(132)) || var_bh[func_dec(28)](func_dec(133));
      const var_bm = var_bh === func_dec(37) || var_bh === func_dec(134) || var_bh === func_dec(135) || var_bh === func_dec(136) || var_bh === func_dec(137) || var_bh === func_dec(138);
      if (var_bm && !var_bg) {
        if (var_bb[func_dec(139)]) {
          try {
            const var_bp = await var_bb[func_dec(139)][func_dec(108)](var_ba);
            if (var_bp[func_dec(1)] < 400) return var_bp;
          } catch (var_bq) {}
        }
        return new Response(getPortalHtml(), {
          [func_dec(2)]: {
            [func_dec(3)]: func_dec(4)
          }
        });
      }
      if (!var_bg && !var_bl) {
        return func_e(var_ba, var_be);
      }
      if (state[func_dec(48)][func_dec(140)] && (var_bg || var_bh === var_bi)) {
        if (var_bg) return new Response(null, {
          [func_dec(1)]: 503
        });
        return new Response(func_dec(141), {
          [func_dec(1)]: 503,
          [func_dec(2)]: {
            [func_dec(142)]: func_dec(143)
          }
        });
      }
      if (!var_bg) {
        if (!var_bb[func_dec(144)] && (var_bj || var_bh === func_dec(0) + var_bi + func_dec(124))) {
          if (var_bh === func_dec(0) + var_bi + func_dec(124) || isPortalBrowserRequest(var_ba, var_be)) {
            return func_a(renderSetupGuidePage(), 200);
          }
          return new Response(func_dec(145), {
            [func_dec(1)]: 503,
            [func_dec(2)]: {
              [func_dec(3)]: func_dec(146),
              [func_dec(5)]: func_dec(147)
            }
          });
        }
        if (var_bh === func_dec(0) + var_bi + func_dec(124)) {
          let var_br = func_dec(0);
          if (var_bb[func_dec(148)]) {
            try {
              const var_bs = await fetchT(var_bb[func_dec(148)], {}, 4000);
              if (var_bs[func_dec(149)]) var_br = await var_bs[func_dec(150)]();
            } catch (var_bt) {}
          }
          if (!var_br && var_bb[func_dec(139)]) {
            try {
              const var_bu = await var_bb[func_dec(139)][func_dec(108)](new Request(new URL(func_dec(151), var_be)));
              if (var_bu[func_dec(1)] < 400) var_br = await var_bu[func_dec(150)]();
            } catch (var_bv) {}
          }
          if (!var_br) {
            try {
              const var_bw = func_dec(152);
              const var_bx = await fetchT(var_bw, {}, 5000);
              if (var_bx[func_dec(149)]) var_br = await var_bx[func_dec(150)]();
            } catch (var_by) {}
          }
          if (var_br) {
            var_br = var_br[func_dec(43)](new RegExp(func_dec(153), func_dec(45)), CURRENT_VERSION);
            var_br = var_br[func_dec(43)](func_dec(154), var_bb[func_dec(144)] !== undefined ? func_dec(0) : func_dec(155));
            return new Response(var_br, {
              [func_dec(2)]: {
                [func_dec(3)]: func_dec(156)
              }
            });
          }
          return new Response(func_dec(157), {
            [func_dec(1)]: 502
          });
        }
        if (var_bh === func_dec(0) + var_bi + func_dec(125)) return await handleAuth(var_ba, var_be[func_dec(98)], var_bc, var_bb);
        if (var_bh === func_dec(0) + var_bi + func_dec(126) || var_bh[func_dec(28)](func_dec(126))) {
          if (var_ba[func_dec(101)] === func_dec(158)) {
            return new Response(null, {
              [func_dec(1)]: 204,
              [func_dec(2)]: {
                [func_dec(159)]: func_dec(160),
                [func_dec(161)]: func_dec(162),
                [func_dec(163)]: func_dec(164)
              }
            });
          }
          if (var_ba[func_dec(101)] !== func_dec(165)) return new Response(func_dec(166), {
            [func_dec(1)]: 405
          });
          const var_bz = await handleConfigSync(var_ba, var_bb, var_bc);
          var_bz[func_dec(2)][func_dec(96)](func_dec(159), func_dec(160));
          return var_bz;
        }
        if (var_bh === func_dec(0) + var_bi + func_dec(129)) return await handleLogs(var_ba, var_bb, isAuthorized);
        if (var_bh[func_dec(28)](func_dec(130))) return await handleUsersApi(var_ba, var_bb, var_bc);
        if (var_bh[func_dec(28)](func_dec(131))) return await handleStatsApi(var_ba, var_bb);
        if (var_bh[func_dec(28)](func_dec(132))) return await handleUpdateApi(var_ba, var_bb, var_bc);
        if (var_bh[func_dec(28)](func_dec(133))) return await handleApiKeys(var_ba, var_bb, var_bc);
        if (var_bh === func_dec(0) + var_bi + func_dec(128)) return await handleSyncPanel(var_ba, var_bb, var_bc);
        if (var_bh === func_dec(0) + var_bi + func_dec(127)) return await handleTelegramWebhook(var_ba, var_bb, var_be[func_dec(98)], var_bc);
        if (var_bj) {
          const var_ca = var_ba[func_dec(2)][func_dec(7)](func_dec(97)) || var_be[func_dec(98)];
          const var_cb = Array[func_dec(39)](state[func_dec(48)][func_dec(40)]) && state[func_dec(48)][func_dec(40)][func_dec(36)] > 0;
          let var_cc = null;
          let var_cd = false;
          if (var_cb) {
            if (var_bk) {
              const var_cq = String(var_bk)[func_dec(26)]();
              var_cc = state[func_dec(48)][func_dec(40)][func_dec(41)](var_cr => var_cr && typeof var_cr === func_dec(24) && (String(var_cr[func_dec(42)] || func_dec(0))[func_dec(27)]() === var_cq[func_dec(27)]() || String(var_cr[func_dec(12)] || func_dec(0))[func_dec(27)]() === var_cq[func_dec(27)]() || String(var_cr[func_dec(12)] || func_dec(0))[func_dec(43)](new RegExp(func_dec(44), func_dec(45)), func_dec(0))[func_dec(27)]() === var_cq[func_dec(43)](new RegExp(func_dec(44), func_dec(45)), func_dec(0))[func_dec(27)]())) || null;
              var_cd = Boolean(var_cc);
            } else {
              var_cc = state[func_dec(48)][func_dec(40)][0] || null;
              var_cd = Boolean(var_cc);
            }
          } else {
            var_cd = true;
            var_cc = {
              [func_dec(12)]: state[func_dec(119)],
              [func_dec(42)]: func_dec(51),
              [func_dec(167)]: state[func_dec(48)][func_dec(167)] || 0,
              [func_dec(168)]: state[func_dec(48)][func_dec(168)] || 0,
              [func_dec(169)]: state[func_dec(48)][func_dec(169)] || 0
            };
          }
          let var_ce = String(var_be[func_dec(8)][func_dec(7)](func_dec(170)) || var_be[func_dec(8)][func_dec(7)](func_dec(171)) || func_dec(0))[func_dec(27)]();
          if (!var_ce) {
            if (var_be[func_dec(8)][func_dec(172)](func_dec(173))) var_ce = func_dec(173);else if (var_be[func_dec(8)][func_dec(172)](func_dec(69))) var_ce = func_dec(69);else if (var_be[func_dec(8)][func_dec(172)](func_dec(65))) var_ce = func_dec(65);else if (var_be[func_dec(8)][func_dec(172)](func_dec(66)) || var_be[func_dec(8)][func_dec(172)](func_dec(174)) || var_be[func_dec(8)][func_dec(172)](func_dec(175))) var_ce = func_dec(66);else if (var_be[func_dec(8)][func_dec(172)](func_dec(68)) || var_be[func_dec(8)][func_dec(172)](func_dec(67))) var_ce = func_dec(68);else if (var_be[func_dec(8)][func_dec(172)](func_dec(176))) var_ce = func_dec(65);else if (var_be[func_dec(8)][func_dec(172)](func_dec(177))) var_ce = func_dec(177);
          }
          const var_cf = (var_ba[func_dec(2)][func_dec(7)](func_dec(178)) || func_dec(0))[func_dec(27)]();
          const var_cg = isPortalBrowserRequest(var_ba, var_be);
          if (var_cg) {
            if (!var_cd || !var_cc) {
              return func_a(renderNotFoundPage(), 404);
            }
            return await func_d(var_ba, var_be, var_cc, var_ca, var_bb);
          }
          if (var_cb && !var_cd) {
            return new Response(func_dec(179), {
              [func_dec(1)]: 403,
              [func_dec(2)]: {
                [func_dec(3)]: func_dec(146),
                [func_dec(5)]: func_dec(147)
              }
            });
          }
          if (!var_cc) {
            return new Response(func_dec(81), {
              [func_dec(1)]: 404,
              [func_dec(2)]: {
                [func_dec(5)]: func_dec(147)
              }
            });
          }
          const var_ch = var_be[func_dec(8)][func_dec(7)](func_dec(49)) === func_dec(50);
          const var_ci = new Headers();
          var_ci[func_dec(96)](func_dec(5), func_dec(147));
          var_ci[func_dec(96)](func_dec(159), func_dec(160));
          var_ci[func_dec(96)](func_dec(180), func_dec(181));
          const var_cj = computePortalUserModel(var_cc);
          var_ci[func_dec(96)](func_dec(182), buildSubscriptionUserinfo(var_cj));
          if (var_ce === func_dec(177) || var_ce === func_dec(183)) {
            const var_cs = var_cc[func_dec(42)] || func_dec(51);
            const var_ct = var_cc[func_dec(12)] || state[func_dec(119)] || func_dec(184);
            const var_cu = new Date()[func_dec(185)]()[func_dec(85)](func_dec(186))[0];
            const var_cv = state[func_dec(187)]?.[func_dec(40)]?.[String(var_ct)[func_dec(43)](new RegExp(func_dec(44), func_dec(45)), func_dec(0))[func_dec(27)]()] || {
              [func_dec(188)]: 0,
              [func_dec(189)]: 0,
              [func_dec(190)]: func_dec(0)
            };
            const var_cw = usageTotalBytes(var_cv);
            const var_cx = usageDailyBytes(var_cv, var_cu);
            const var_cy = limitReqToBytes(var_cc[func_dec(167)] || 0);
            const var_cz = limitReqToBytes(var_cc[func_dec(168)] || 0);
            const var_da = var_be[func_dec(52)] || func_dec(53);
            const var_db = func_dec(0) + var_da + func_dec(54) + var_ca + func_dec(37) + encodeURI(state[func_dec(48)][func_dec(55)] || func_dec(13)) + func_dec(0);
            const var_dc = Array[func_dec(39)](state[func_dec(48)][func_dec(40)]) && state[func_dec(48)][func_dec(40)][func_dec(36)] > 0;
            const var_dd = var_cc[func_dec(42)] === func_dec(51) && !var_dc ? var_db : func_dec(0) + var_db + func_dec(56) + encodeURIComponent(var_cc[func_dec(42)] || var_cc[func_dec(12)] || func_dec(0)) + func_dec(0);
            const var_de = func_dec(0) + var_dd + func_dec(0) + (var_dd[func_dec(25)](func_dec(57)) ? func_dec(58) : func_dec(57)) + func_dec(191);
            const func_g = var_di => func_dec(0) + var_dd + func_dec(0) + (var_dd[func_dec(25)](func_dec(57)) ? func_dec(58) : func_dec(57)) + func_dec(0) + var_di + func_dec(0);
            let var_df = func_dec(192);
            if (var_cc[func_dec(169)]) {
              const var_dj = new Date(var_cc[func_dec(169)]);
              var_df = var_dj[func_dec(185)]()[func_dec(85)](func_dec(186))[0] + func_dec(193) + var_dj[func_dec(194)]()[func_dec(85)](func_dec(193))[0][func_dec(30)](0, 5);
            }
            let var_dg = [];
            try {
              var_dg = await collectPortalConfigs(var_ca, var_cc[func_dec(42)], var_ch);
            } catch (var_dk) {
              var_dg = [];
            }
            const var_dh = buildProtocolSummary(var_dg);
            return new Response(JSON[func_dec(195)]({
              [func_dec(196)]: var_cs,
              [func_dec(197)]: var_ct,
              [func_dec(198)]: (var_cw / 1073741824)[func_dec(199)](2),
              [func_dec(200)]: var_cc[func_dec(167)] ? (var_cy / 1073741824)[func_dec(199)](2) : func_dec(192),
              [func_dec(201)]: (var_cx / 1073741824)[func_dec(199)](2),
              [func_dec(202)]: var_cc[func_dec(168)] ? (var_cz / 1073741824)[func_dec(199)](2) : func_dec(192),
              [func_dec(203)]: var_df,
              [func_dec(204)]: var_cc[func_dec(205)] ? func_dec(206) : func_dec(207),
              [func_dec(208)]: var_dd,
              [func_dec(209)]: var_de,
              [func_dec(210)]: safeBtoa(var_dd),
              [func_dec(60)]: REZA_BRAND[func_dec(61)],
              [func_dec(62)]: REZA_BRAND[func_dec(62)],
              [func_dec(1)]: var_cj[func_dec(1)],
              [func_dec(211)]: var_cj[func_dec(211)],
              [func_dec(190)]: var_cj[func_dec(190)],
              [func_dec(212)]: var_cj[func_dec(212)],
              [func_dec(213)]: var_cj[func_dec(213)],
              [func_dec(214)]: var_cj[func_dec(214)],
              [func_dec(215)]: var_cj[func_dec(215)],
              [func_dec(216)]: var_cj[func_dec(216)],
              [func_dec(217)]: var_cj[func_dec(217)],
              [func_dec(218)]: var_dg[func_dec(36)],
              [func_dec(71)]: var_dh,
              [func_dec(64)]: {
                [func_dec(65)]: func_g(func_dec(219)),
                [func_dec(66)]: func_g(func_dec(220)),
                [func_dec(67)]: func_g(func_dec(221)),
                [func_dec(69)]: var_dd
              }
            }), {
              [func_dec(2)]: {
                [func_dec(3)]: func_dec(222),
                [func_dec(159)]: func_dec(160),
                [func_dec(182)]: var_ci[func_dec(7)](func_dec(182)) || func_dec(0)
              }
            });
          }
          let var_ck = var_ce === func_dec(65) || var_ce === func_dec(176) || var_ce === func_dec(223);
          let var_cl = var_ce === func_dec(224) || var_ce === func_dec(66) || var_ce === func_dec(174) || var_ce === func_dec(175);
          let var_cm = var_ce === func_dec(225) || var_ce === func_dec(226);
          let var_cn = var_ce === func_dec(68) || var_ce === func_dec(227) || var_ce === func_dec(67) || var_ce === func_dec(228);
          let var_co = var_ce === func_dec(173) || var_ce === func_dec(150) || var_ce === func_dec(229);
          if (!var_ck && !var_cl && !var_cm && !var_cn && !var_co) {
            if (var_cf[func_dec(25)](getGamma()) || var_cf[func_dec(25)](func_dec(223)) || var_cf[func_dec(25)](func_dec(230))) var_ck = true;else if (var_cf[func_dec(25)](func_dec(174)) || var_cf[func_dec(25)](func_dec(66)) || var_cf[func_dec(25)](func_dec(231))) var_cl = true;
          }
          const var_cp = var_cc[func_dec(42)] || var_bk;
          if (var_ck) {
            var_ci[func_dec(96)](func_dec(3), func_dec(232));
            return new Response(await buildYamlProfile(var_ca, var_cp, var_ch), {
              [func_dec(2)]: var_ci
            });
          } else if (var_cl) {
            var_ci[func_dec(96)](func_dec(3), func_dec(222));
            return new Response(JSON[func_dec(195)](await buildSingBoxJsonProfile(var_ca, var_cp, var_ch), null, 2), {
              [func_dec(2)]: var_ci
            });
          } else if (var_cm) {
            var_ci[func_dec(96)](func_dec(3), func_dec(222));
            return new Response(JSON[func_dec(195)](await buildClashJsonProfile(var_ca, var_cp, var_ch), null, 2), {
              [func_dec(2)]: var_ci
            });
          } else if (var_cn) {
            var_ci[func_dec(96)](func_dec(3), func_dec(222));
            return new Response(JSON[func_dec(195)](await buildVJsonProfile(var_ca, var_cp, var_ch), null, 2), {
              [func_dec(2)]: var_ci
            });
          } else if (var_co) {
            var_ci[func_dec(96)](func_dec(3), func_dec(146));
            return new Response(await buildUriProfile(var_ca, var_cp, var_ch), {
              [func_dec(2)]: var_ci
            });
          } else {
            var_ci[func_dec(96)](func_dec(3), func_dec(146));
            return new Response(safeBtoa(await buildUriProfile(var_ca, var_cp, var_ch)), {
              [func_dec(2)]: var_ci
            });
          }
        }
      }
      if (var_bg) {
        if (state[func_dec(48)][func_dec(205)]) return new Response(null, {
          [func_dec(1)]: 503
        });
        const var_dl = var_ba[func_dec(2)][func_dec(7)](func_dec(88)) || func_dec(233);
        const var_dm = wsRateCheck(var_dl);
        if (var_dm === func_dec(234)) return new Response(func_dec(235), {
          [func_dec(1)]: 429
        });
        if (var_dm === func_dec(236)) await sleepMs(1500);
        let var_dn = -1;
        const var_do = var_be[func_dec(8)][func_dec(7)](func_dec(237));
        if (var_do !== null) var_dn = parseInt(var_do, 10);
        return await processTelemetryStream(var_bb, var_bc, var_dn);
      }
      return new Response(null, {
        [func_dec(1)]: 404
      });
    } catch (var_dp) {
      try {
        let var_dq = func_dec(37);
        let var_dr = false;
        try {
          const var_ds = new URL(var_ba[func_dec(121)]);
          var_dq = var_ds[func_dec(80)] || func_dec(37);
          const var_dt = String(var_ba[func_dec(2)][func_dec(7)](func_dec(238)) || func_dec(0))[func_dec(27)]();
          var_dr = var_dt[func_dec(25)](func_dec(239)) || var_dq[func_dec(25)](func_dec(240)) || var_dq[func_dec(28)](func_dec(126));
        } catch (var_du) {}
        return renderWorkerErrorPage({
          [func_dec(177)]: var_dr,
          [func_dec(42)]: var_dp && var_dp[func_dec(42)] || func_dec(241),
          [func_dec(77)]: var_dp && var_dp[func_dec(77)] || func_dec(242),
          [func_dec(79)]: var_dq,
          [func_dec(243)]: new Date()[func_dec(185)]()
        });
      } catch (var_dv) {
        try {
          return new Response(func_dec(244), {
            [func_dec(1)]: 500,
            [func_dec(2)]: {
              [func_dec(3)]: func_dec(146),
              [func_dec(5)]: func_dec(147)
            }
          });
        } catch (var_dw) {
          return new Response(null, {
            [func_dec(1)]: 500
          });
        }
      }
    } finally {
      try {
        state[func_dec(111)] = Math[func_dec(112)](0, (Number(state[func_dec(111)]) || 0) - 1);
      } catch (var_dx) {}
    }
  },
  [func_dec(245)]: async function (var_dy, var_dz, var_ea) {
    try {
      if (!var_dz || typeof var_dz !== func_dec(24)) var_dz = {};
      if (!var_ea || typeof var_ea !== func_dec(24)) var_ea = {};
      await loadSysConfig(var_dz, var_ea);
      if (state[func_dec(48)][func_dec(246)]) {}
    } catch (var_eb) {}
  }
};