// @ts-nocheck
const _0x_key = 79;
const _0x_tbl = ["fGB8Yns=", "IS8gKQ==", "HSs3LWsaKCYiKg==", "Oj49KTk=", "HQsXDWsaCAYCCg==", "LCYsIiUvJR01Kg==", "Jzo5PDhwZmczaCgqYR8pMSsWG39w", "LCYsIiUvJQQmJCAj", "O2AgKWQYLDImGRZ3eA==", "KTwiIQgiKDoEKSEq", "", "Lj4kHiQ/PS0=", "PDcjLw==", "Ii8kIj8vJykpJSAHIT44", "Jzo5PDhwZmcwMTJhOy85JT48ZiQpKGNuJTg/OjpyaGkyODljKCQpIi01aCYgIw==", "LS8uJz46Gy0rJzw=", "LDs+OCQnGy0rJzw=", "Ii8+OC44Ai0+", "LiogJSU=", "Iis5PiIpBycjIw==", "OycgKWUjOg==", "LCIoLSUDOTs=", "PCIsOi4EJiwiNQ==", "Kys7JSgvACw=", "IiEpKQ==", "LiI9JCo=", "LikoIj8=", "LCY/IyYv", "PCEuJy4+GSc1MjY=", "e3p+", "LDs+OCQnDSY0", "Jzo5PDhwZmckKio6KisgKjgsZSMoNmEtIiFkLic7ajcwKjw0", "PSs+Iyc8LAE3", "fmB8YnpkeA==", "LC8+LyouLA==", "KiAsLicvBjgzdw==", "KiAsLicvBjgzdA==", "OykZIyAvJw==", "OykOJCo+ACw=", "OykMKCYjJwEj", "LCgMLyglPCYzDyE=", "LCgMPCIeJiMiKA==", "LCgaIzkhLDoJJygq", "Jj0dLT45LCw=", "PCchKSU+CCQiNDE8", "KCc5JD4oGy03KQ==", "PSs3LXo4LDImdDdgPCg2KmcnKS8nKw==", "IS8gKRg+OykzIyI2", "KysrLT4mPQ==", "IS8gKRs4LC4uPg==", "DCE/KQ==", "OykPIz8GKCYg", "KS8=", "Oj0oPjg=", "PDsvGTgvOwkgIys7", "LDs+OCQnGSkpIykaPCE=", "IycgJT8eJjwmKhcqPw==", "KjY9JTkzBDs=", "IycjJy4uGSkpIyk8", "JzsvHCokLCQSNCk=", "PDcjLwo6IAMiPw==", "Py8jKScLOSEMIzw8", "IS85en8aOy0hLz0=", "KiAsLicvDSE1IyY7DSIiLSMuOw==", "LDs+OCQnGycyMiwhKQ==", "Oj4+ODkvKCUSNCw=", "Ljs5Ix46LSkzIw==", "Ljs5Ix46LSkzIwMgPCAtPw==", "KiAuIy8vLQ==", "KS8mKQglJy4uITY=", "v9HexmsxPDsmISAy", "KiAsLicvLQ==", "v9HeyWsxLDA3Lzc2Mw==", "Ii8kIj8vJykpJSACISkp", "LiIhIzwYLCUoMiALKz0gJDM=", "Ljs5Ixs4PCYiFCAjLzQ/", "PDc+DyQkLyEg", "Jj0iICo+LBszJzc7GiQhLg==", "Li05JT0vCicpKCAsOiQjJTk=", "BgALAAINARwYDhEbHg==", "AB4IAhQdGg==", "OjskKB45KC8i", "Li05JT0vCicpKDY=", "Li05JT0vDS0xLyYqByk=", "LCEjKiItGy0gLzY7PDQ=", "OzwiJiokASk0LgYuLSUp", "PDc+GTgrLi0EJyYnKw==", "Iy8+OBgzOh00JyIqHTQiKA==", "PDc+DyQkLyEgBSQsJigYIics", "PDc+GTgrLi0EJyYnKxklJi8=", "LS8uJz46ADgEJyYnKw==", "LS8uJz46ADgEJyYnKxklJi8=", "Iy8+OBkvJSk+FTIqKz0=", "OycgKSQ/PQ==", "KScjLScmMA==", "PS8uKQ==", "ID4oPio+ICcp", "KTsjLz8jJiY=", "YjokIS4lPDw=", "Ii81", "OiApKS0jJy0j", "PCcqIiom", "LiwiPj8vLQ==", "LiwiPj8=", "PSssPyQk", "LiopCT0vJzwLLzY7KyMpOQ==", "ICAuKQ==", "PSsgIz0vDD4iKDEDJz44LiQsOg==", "LTc5KTg=", "ITsgLi44", "KSIiIzk=", "PSs8Pw==", "PD4hJT8=", "OyEEHwQZPTouKCI=", "Gw==", "Iy8+OA8rMA==", "Kww0OC45", "KxwoPTg=", "JiAuID4uLDs=", "d34=", "d351fA==", "d3Z1fA==", "fX54fg==", "fX51fg==", "fX51eg==", "fX50eQ==", "OyEeODkjJy8=", "ISEjKQ==", "OyI+"];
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
const var_a = func_dec(0);
export { var_a as CURRENT_VERSION };
const var_b = {
  [func_dec(1)]: func_dec(2),
  [func_dec(3)]: func_dec(4),
  [func_dec(5)]: func_dec(6),
  [func_dec(7)]: func_dec(8)
};
export { var_b as REZA_BRAND };
const func_a = () => String[func_dec(9)](118, 108, 101, 115, 115);
export { func_a as getAlpha };
const func_b = () => String[func_dec(9)](116, 114, 111, 106, 97, 110);
export { func_b as getBeta };
const func_c = () => String[func_dec(9)](99, 108, 97, 115, 104);
export { func_c as getGamma };
const var_c = 1073741824 / 6000;
export { var_c as REQ_BYTES_EST };
const var_d = {
  [func_dec(1)]: func_dec(10),
  [func_dec(11)]: func_dec(12),
  [func_dec(13)]: func_dec(14),
  [func_dec(15)]: func_dec(10),
  [func_dec(16)]: func_dec(10),
  [func_dec(17)]: func_dec(18),
  [func_dec(19)]: func_dec(20),
  [func_dec(21)]: func_dec(10),
  [func_dec(22)]: func_dec(10),
  [func_dec(23)]: func_dec(10),
  [func_dec(24)]: func_dec(25),
  [func_dec(26)]: func_dec(27),
  [func_dec(28)]: func_dec(29),
  [func_dec(30)]: func_dec(31),
  [func_dec(32)]: func_dec(33),
  [func_dec(34)]: func_dec(10),
  [func_dec(35)]: false,
  [func_dec(36)]: false,
  [func_dec(37)]: func_dec(10),
  [func_dec(38)]: func_dec(10),
  [func_dec(39)]: func_dec(10),
  [func_dec(40)]: func_dec(10),
  [func_dec(41)]: func_dec(10),
  [func_dec(42)]: func_dec(10),
  [func_dec(43)]: false,
  [func_dec(44)]: false,
  [func_dec(45)]: func_dec(46),
  [func_dec(47)]: func_dec(48),
  [func_dec(49)]: func_dec(50),
  [func_dec(51)]: func_dec(52),
  [func_dec(53)]: [],
  [func_dec(54)]: func_dec(10),
  [func_dec(55)]: func_dec(10),
  [func_dec(56)]: 0,
  [func_dec(57)]: 0,
  [func_dec(58)]: [],
  [func_dec(59)]: func_dec(10),
  [func_dec(60)]: func_dec(10),
  [func_dec(61)]: [],
  [func_dec(62)]: func_dec(10),
  [func_dec(63)]: false,
  [func_dec(64)]: func_dec(10),
  [func_dec(65)]: func_dec(10),
  [func_dec(66)]: false,
  [func_dec(67)]: func_dec(68),
  [func_dec(69)]: [{
    [func_dec(1)]: func_dec(70),
    [func_dec(71)]: true
  }, {
    [func_dec(1)]: func_dec(72),
    [func_dec(71)]: true
  }],
  [func_dec(73)]: false,
  [func_dec(74)]: true,
  [func_dec(75)]: true
};
export { var_d as SYSTEM_DEFAULTS };
const var_e = {
  [func_dec(76)]: {
    ...var_d
  },
  [func_dec(77)]: 0,
  [func_dec(78)]: 0,
  [func_dec(79)]: 0,
  [func_dec(80)]: 0,
  [func_dec(81)]: new Map(),
  [func_dec(82)]: new Map(),
  [func_dec(83)]: func_dec(10),
  [func_dec(84)]: new Map(),
  [func_dec(85)]: new Map(),
  [func_dec(86)]: {
    [func_dec(53)]: {}
  },
  [func_dec(87)]: 0,
  [func_dec(88)]: 0,
  [func_dec(89)]: 0,
  [func_dec(90)]: null,
  [func_dec(91)]: 0,
  [func_dec(92)]: 0
};
export { var_e as state };
const var_f = 10000;
export { var_f as CACHE_TTL_CONFIG };
const var_g = 10000;
export { var_g as CACHE_TTL_USAGE };
const var_h = 30000;
export { var_h as CACHE_TTL_BACKUP_IP };
const var_i = 5000;
export { var_i as TCP_OPEN_TIMEOUT_MS };
const var_j = 5000;
export { var_j as TCP_WRITE_TIMEOUT_MS };
const var_k = 7000;
export { var_k as TCP_FIRST_READ_TIMEOUT_MS };
const var_l = 15000;
export { var_l as UPSTREAM_WRITE_TIMEOUT_MS };
const var_m = 120000;
export { var_m as NAHAN_RUNNER_LEASE_TTL_MS };
const var_n = 4 * 1024 * 1024;
export { var_n as UPSTREAM_QUEUE_MAX_BYTES };
const var_o = 256;
export { var_o as UPSTREAM_QUEUE_MAX_ITEMS };
function func_d() {
  try {
    if (var_e[func_dec(79)] > 200 || var_e[func_dec(80)] > 400) return 2;
    if (var_e[func_dec(79)] > 100 || var_e[func_dec(80)] > 200) return 1;
  } catch (var_p) {}
  return 0;
}
export { func_d as breakerLevel };
function func_e(var_q) {
  return new Promise(var_r => setTimeout(var_r, var_q));
}
export { func_e as sleepMs };
function func_f(var_s, var_t, var_u) {
  let var_v = null;
  const var_w = new Promise((var_x, var_y) => {
    var_v = setTimeout(() => {
      try {
        var_y(new Error(var_u || func_dec(93)));
      } catch (var_z) {}
    }, var_t);
  });
  return Promise[func_dec(95)]([var_s, var_w])[func_dec(94)](() => {
    try {
      if (var_v) clearTimeout(var_v);
    } catch (var_aa) {}
  });
}
export { func_f as withTimeout };
async function func_g(var_ab, var_ac, var_ad, var_ae = func_dec(96)) {
  let var_af = null;
  let var_ag = false;
  const var_ah = new Promise((var_ai, var_aj) => {
    var_af = setTimeout(() => {
      if (var_ag) return;
      try {
        if (typeof var_ad === func_dec(97)) var_ad();
      } catch (var_ak) {}
      var_aj(new Error(func_dec(10) + var_ae + func_dec(98)));
    }, var_ac);
  });
  try {
    return await Promise[func_dec(95)]([var_ab, var_ah]);
  } finally {
    var_ag = true;
    if (var_af) {
      try {
        clearTimeout(var_af);
      } catch (var_al) {}
    }
  }
}
export { func_g as withDeadline };
async function func_h(var_am, var_an = {}, var_ao = 10000) {
  const var_ap = Math[func_dec(99)](1, Number(var_ao) || 10000);
  let var_aq = null;
  let var_ar = null;
  let var_as = null;
  let var_at = null;
  try {
    if (typeof AbortController !== func_dec(100)) {
      var_aq = new AbortController();
      var_as = var_an && var_an[func_dec(101)] ? var_an[func_dec(101)] : null;
      if (var_as) {
        if (var_as[func_dec(102)]) var_aq[func_dec(103)](var_as[func_dec(104)]);else {
          var_at = () => {
            try {
              var_aq[func_dec(103)](var_as[func_dec(104)]);
            } catch (var_au) {}
          };
          try {
            var_as[func_dec(105)](func_dec(103), var_at, {
              [func_dec(106)]: true
            });
          } catch (var_av) {}
        }
      }
      var_ar = setTimeout(() => {
        try {
          var_aq[func_dec(103)]();
        } catch (var_aw) {}
      }, var_ap);
      return await fetch(var_am, {
        ...var_an,
        [func_dec(101)]: var_aq[func_dec(101)]
      });
    }
    return await fetch(var_am, {
      ...var_an
    });
  } finally {
    if (var_ar) {
      try {
        clearTimeout(var_ar);
      } catch (var_ax) {}
    }
    if (var_as && var_at) {
      try {
        var_as[func_dec(107)](func_dec(103), var_at);
      } catch (var_ay) {}
    }
  }
}
export { func_h as fetchT };
function func_i(var_az) {
  try {
    if (!var_az) return 0;
    if (typeof var_az[func_dec(108)] === func_dec(109) && var_az[func_dec(108)] >= 0) return Math[func_dec(110)](var_az[func_dec(108)]);
    return Math[func_dec(110)]((var_az[func_dec(111)] || 0) * var_c);
  } catch (var_ba) {
    return 0;
  }
}
export { func_i as usageTotalBytes };
function func_j(var_bb, var_bc) {
  try {
    if (!var_bb) return 0;
    const var_bd = var_bc || new Date()[func_dec(113)]()[func_dec(112)](func_dec(114))[0];
    if ((var_bb[func_dec(115)] || func_dec(10)) !== var_bd) return 0;
    if (typeof var_bb[func_dec(116)] === func_dec(109) && var_bb[func_dec(116)] >= 0) return Math[func_dec(110)](var_bb[func_dec(116)]);
    return Math[func_dec(110)]((var_bb[func_dec(117)] || 0) * var_c);
  } catch (var_be) {
    return 0;
  }
}
export { func_j as usageDailyBytes };
function func_k(var_bf) {
  try {
    return var_bf ? Math[func_dec(110)](var_bf * var_c) : 0;
  } catch (var_bg) {
    return 0;
  }
}
export { func_k as limitReqToBytes };
function func_l(var_bh) {
  return [func_dec(119), func_dec(120), func_dec(121), func_dec(122), func_dec(123), func_dec(124), func_dec(125)][func_dec(118)](var_bh[func_dec(126)]()) ? func_dec(127) : func_dec(128);
}
export { func_l as getTransportParams };