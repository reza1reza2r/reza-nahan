// @ts-nocheck
import { state, usageTotalBytes, usageDailyBytes, limitReqToBytes, REZA_BRAND } from "./config.js";
import { buildUriProfileEntries } from "./subs/generators.js";
import { REZA_FONT_AR, REZA_FONT_LAT, REZA_PORTAL_CSS, REZA_PORTAL_HTML, REZA_PORTAL_JS, REZA_QR_JS, REZA_NOTICE_HTML } from "./portalAssets.js";
const _0x_key = 79;
const _0x_tbl = ["OXw/LTI2MTomPzk8JyMrZigmMDs1LCEpLyMzNiokJjUtMyMkJCQnJjQ0LiQrITo+JCkiLTM6Njs8KCU4KycsOyggJCE/LTI2Jy0sKScgNjEkIi4tISE/OScvPTw3OzwpKTIwIjshODc5PDogIzkjISIiNzk9KTQuOSQvPyUlLTUuKD43LjcxKiojOzQ3JzY8OSwgJzYmOCIoJiMvPiQ3PHsqKD45LDs/IDc9Li0zOjU2OiUjJTYmIy8yMT8yKiNmIj08N2smIycoIj82KDAuKTYzJjk4OyMsNCsvJzg5OjAhKz8pG2k=", "Jg==", "KSIsKw==", "KSE/ISo+", "PS86", "LS8+KX1+", "LCIsPyM=", "PCcjKyklMQ==", "PCcjK2YoJjA=", "PCw=", "OSQ+IyU=", "OXw/LTI=", "Ni8gIA==", "JT0iIg==", "JiA+KSg/Oy0=", "PCssPigiGSk1Jyg8", "OyEBIzwvOwsmNSA=", "KCs5", "OScoOw==", "", "JzogIA==", "Jy8+", "JyssKC44Og==", "Oj0oPmYrLi0pMg==", "Oys+OA==", "Li0uKTs+", "PCsuYS0vPSsvayEqPTk=", "KyEuOSYvJzw=", "JiAuID4uLDs=", "Oys1OGQiPSUr", "PSs9ICopLA==", "FGhxcmltFA==", "KA==", "aQ==", "aS8gPHA=", "cw==", "aSI5dw==", "cQ==", "aSk5dw==", "bQ==", "aT84Iz9x", "aA==", "aW1+dXA=", "PDo/JSUtIC4+", "Ezt9fHgp", "Ezt/fHly", "Ezt/fHlz", "FH5gdRY=", "lP6W/ZD4kvuc8p76lfuX/JHxk/4=", "EBELAwUeFgkVGRo=", "EBELAwUeFgQGEhoQ", "EBEPBxQRCGUddmh2ERBnFBU=", "LC8hIA==", "Jy8+AzwkGTooNiA9OjQ=", "PzwiOCQ+MDgi", "OSIoPzg=", "PzwiOCQBLDE=", "Iy8vKSc=", "GQIIHxg=", "OzwiJiok", "GzwiJiok", "OSMoPzg=", "GQMoPzg=", "PCYsKCQ9OickLTY=", "PD0=", "HCYsKCQ9OickLTY=", "IDolKTk=", "PCIkLy4=", "OyEYPDsvOwsmNSA=", "ABoFCRk=", "Jj0MPjkrMA==", "KSE/CSopIQ==", "Ojwk", "PDo/JSUt", "PzwiOCQ=", "Pzs+JA==", "IS8gKQ==", "DCEjKiItaQ==", "ICwnKSg+", "ISE6", "PD4hJT8=", "OyEEHwQZPTouKCI=", "Gw==", "Jio=", "Li05JT0vDS0xLyYqByk=", "Yg==", "PDc+GTgrLi0EJyYnKw==", "Oj0oPjg=", "Ii81", "PSs8Pw==", "Iy8+OA8rMA==", "IycgJT8eJjwmKhcqPw==", "KSIiIzk=", "IycgJT8OKCErPxcqPw==", "KjY9JTkzBDs=", "LDwoLT8vLQkz", "Li05JT0v", "KjY9JTkvLQ==", "Jj0dLT45LCw=", "Kyc+LSkmLCw=", "LCskIA==", "CysrLT4mPQ==", "OjskKA==", "PDosOD45", "KjY9JTkvOgkz", "Ky80PwcvLzw=", "PjsiOCoIMDwiNQ==", "Ky8kIDIbPCczJwc2Oig/", "Oj0oKAkzPS00", "Oj0oKB8lLSk+BDw7Kz4=", "PSsgLSIkICYgBDw7Kz4=", "PjsiOCoNCw==", "OyELJTMvLQ==", "Ky8kIDIbPCczJwIN", "Kyc+LSkmLCwVIyQ8ISM=", "ISE5KTg=", "PCE/OA==", "JCs0Pw==", "IysjKz8i", "JSEkIg==", "b4z6bA==", "b2U=", "rc7Z", "Iyc+OA==", "PDsgISo4MA4m", "PDsgISo4MA0p", "cz07K2s8IC0wBCo3c298a3ppenNmd3tsbSoiJiV1ZSgqIStvbDg+OycsI3htLTg+OS8nPAQpKSA8b2w4PjsnLCNoOCcpOCN3a3lpfmdvPTk+JCEsZSsvKyotLDx2aDsnMighbW4+ODklIi1qKiwhKycjIiR0ajUpMCEqb2wqOCApai4sKyooInZoPToyI2dxcj8pKD5pMHpkfWF7b2wyd2twaXNnbzkkKD8idGp2d2t6bG0kLiMuIDN7Z35/Y3lpajswemR2bWFzcDsrPSBnInhtA3x5ZX9pcGlzE3lgfw15ZHtodWh3b35tfGt6aXl0aHZvegV5ZX0Ieml0ZX1gf2x7anlod2Z2YXttemV4P39pcCR9YH9seWR7aHdmdW9+bX5leGl6aXQtfWB+bmR0dWc0MCJx", "cz07K2s8IC0wBCo3c298a3ppenNmd3tsbSoiJiV1ZSgqIStvbDg+OycsI3htLTg+OS8nPAQpKSA8b2w4PjsnLCNoOCcpOCN3a3lpfmdvPTk+JCEsZSsvKyotLDx2aDsnMighbW4+ODklIi1qKiwhKycjIiR0ajUpMCEqb2wqOCApai4sKyooInZoPToyI2dxcj8pKD5pMHpkdmF7b2wyd2t7aXNnbzkkKD8idGpxaHBtbiUpIi0hPHpkc2F7b2w5MnRqdmhxbWFzcDkvKjxnPnhtf3luazN0anRocG1uOiUvPiF1ZXBremxtJC4jLiAze2d5YHhuazgxdWV3a3tsYnJ3OCwrM2Y9cmx+Yn5oaTF6ZHR7bG07Ii49IHpkc2F7b2wjLyAvLzJ4bXhjeWlqOzB6ZHRhem9jdXY5KTMuZStzbwF6fml5cy53YXo7fmV+AXlzPAh+dm19fyJ7ZnIwd2F6BX1zMAR5c2Z0d2B/JHlkfT51aHYHf3k2BntxZnJmdHdgeCR5PHsganQ/bWFzcGQ5Py95", "cyokOmspJSk0NXhtLSsrZiM9LSpkew==", "cyokOmspJSk0NXhtLSsrZiMnLihkew==", "cyxtLycrOjt6ZCYpKWAiKicsank=", "c2Evcg==", "cyokOmspJSk0NXhtLSsrZjk8KmV4eTw+LCJrKSUpNDV4bT4/Iz8lZComIiIqbj1h", "bXA=", "c2E+PCokd3Q0KyQjIm0vJys6O3pkJikpYCEuPihqeQ==", "c2E+ISomJXZ7aSEmOHM=", "c2EpJT10", "cyokOmspJSk0NXhtLSsrZisqPC4pKzxscw==", "cyw4OD8lJ2gzPzUqc28uPj49JylkZSwiLD84d2srISFoLi05bmsuKDwmayYgPjRhKCwudWU=", "bW4sPiIrZCQmJCAjc2+W4pP3k8tmn+aW6pXNk8iTy5zqbW45JT8mLHVlnOyW8JbAa5DgkOCfw5bPlsCR5Wt2", "c2EvOT8+JiZ5", "cyw4OD8lJ2gzPzUqc28uPj49JylkZSwiLD84d2srISFoLi05bmsuKDwmazQ9Yy4qLHdr", "bW4sPiIrZCQmJCAjc2+VzZPMkOCdyZf6bR0ZaGk8LjIpKnNvlc2TzJDgncmX+m0dGWh3", "ls+V9ZPtkMw=", "l/SWwJP7kMmf/53ol8k=", "lsuUypLIkf6cyg==", "l/+UxJP4", "leGWwJHlke+f7p3olcGU4Q==", "lsuX45PtkeCf4Z7Dluc=", "leeWwJLOkMCf7p3olcGU4Q==", "l+aV65DGkeI=", "E2ByfGBu", "bw==", "E2B9aA==", "Oj0oPg==", "LCEjKiItOg==", "lsiV65LPkfyf6J36", "lsiV65LPkeWf6ZzHluI=", "b5TklOyTz5HGncmV4Q==", "PzwiOCQpJiQ0", "Ii89", "cyokOmspJSk0NXhtKyA8PzNkOzMnMSpsc3A4OigmZyUpLj0+cWkpLGUuJSptbiw+IitkIC4iISogcG4/ODwtZXh5PDgqbD0jLD8FKT1ybH1se2p7fGd0cW1uKyUnJnRqKSkrKmxtPz84JiMie2csOz8+LiQ9CygqKj1sbT8/OCYjImsyJio5JHZoeGZ/ZGU8Oj8jIC9kJC4oICwvPXFpOCY9KSJnbz05PiQhLGUrLysqJCIlJXdrOigzKytsc3A7Kz0gZyJ4bQN5Yn5qeHFpcy1+ewB7a3t/Pmpya3oDfH5re38ecGhwAn96bHp8P2VwZGpxcmI/PS13dGg1NS4gc3Apai0pMydoJn91InZoJycEKSspJyo/aXST4Z/hnMmXzJfHkOaTy2ad55b8lOyRxWiewJzKluqXx5L9aJ7AnsOW/pThdmYqeXo2Py8jbC8rPSlqL3R3IHBuJSUKJykgLCg9DyMvM2t2nsGcyZfFlPlqkM+cyp/Jbpflk+2Qzp7HnsOU4pfHapHgn/ed6JXBbJPtksSewGWX6ZX4k+CR+Z/hn+Zulf+T7ZHmn+ycyG6UypP+keeewWWX6ZX/k+BndGg1NS4gc3BkLiA+eQ==", "O2MoIS44KCQj", "O2M/Izgv", "O2MsISkvOw==", "LTwsIi8=", "Oj49KTk=", "EBEPBxQIGwkJAhoaHh0JGRUW", "EBEPBxQJAQkJCAADERgeBxUW", "LCYsIiUvJR01Kg==", "EBEPBxQfGg0VCAQCCxIT", "EBEPBxQZHAoYExcDERI=", "PDsvGTkm", "EBEPBxQZHQkTExYQDQENGBkWFw==", "EBEPBxQZHQkTExYQGgICDhUW", "EBEPBxQZHQkTExYQGggUHxUW", "EBEPBxQJBh0JEhobCxUYFBU=", "EBEPBxQPERgOFBwQHgQABxUW", "EBEPBxQZHQkTGQEOFx4TFA==", "EBEPBxQZHQkTGRcKAwwFBQMHDxgZ", "EBEPBxQZHQkTGRAcCwkTFA==", "EBEPBxQZHQkTGRQaARkNFBU=", "EBEPBxQZHQkTGRYbDxkZGBUW", "EBEPBxQZHQkTGQYAAAsFDBkWFw==", "EBEPBxQZHQkTGQYdCwwYDg4WFw==", "EBEPBxQZHQkTGQYdCwwYDg4WCwsHFhwREg==", "KiM9ODI=", "EBEPBxQZHQkTGQkOHRkTFA==", "EBEPBxQZHQkTGQkOHRkTCAYIGxQZGg==", "EBEPBxQZHQkTGRAaBwkTFA==", "rc7r", "EBEPBxQZHQkTGRUdARkDCAUFGxgZ", "EBEPBxQZHQkTGRUdARkDCAUFGxgSDBsCCBMU", "EBEPBxQZHQkTGRUdARkDCAUFGxgFCQ4dHhMU", "PCM=", "EBEPBxQJBgYBDwIcEQUYBgYWFw==", "EBEPBxQJGhsYGQ==", "EBEPBxQAGgcJGRo=", "EBEPBxQZChoOFhEQEQ==", "RQ==", "PyE/OComZDwiKzUjLzkpZi8kODM/", "OyEjKQ==", "Ji0iIg==", "cz07K2s8IC0wBCo3c298a3ppenNmd3tsbSoiJiV1ZSgqIStvbDg+OycsI3htLTg+OS8nPAQpKSA8b2w4PjsnLCNoOCcpOCN3a3lpfmdvPTk+JCEsZSsvKyotLDx2aDsnMighbW4+ODklIi1qKiwhKycjIiR0ajUpMCEqb2wqOCApai4sKyooInZoPToyI2dxci4lOSklLWclPXJsfH5paioxemR0fWxtPnZocWZyZGpxcj0tPyJpLHpkCH58bXQ9fwR5dWZ0eWB/OmV4a2d5emo8OCpy", "KS8=", "PychIA==", "l+CV+5Pt", "Oyc5IC4=", "lsiUyZPtksSf8mWW8JTKks5pkcKfwJXnlMprk8+Q857q", "LSEpNQ==", "l+GV/WuTz5HCnuKUwpX4a5P3kcGfwW+W6pT/kuOQ9p7iledtlOWS/pDgncmUwm2U+pLnaJ/pneiW4mJrkM+RwZ7qb5fJlOaS8ZHAZp3nlvSU5GqR557OneeW6pT6k85on+ycy5bqlP9qk+GewGWUwpXra5LukPVmneWXyZbkkviQ4J/Ab5fzl8eS7pHCZp3nluKVzGqR4p/hZZfmlf2T+5H7nMpll/qUxJPlZw==", "KiA=", "Cjw/Izk=", "DCE4IC9qJyczZjcqICkpOWo9ICJmNSA8OS0n", "HCEgKT8iICYgZjIqIDlsPDgmJiBmMicnISlrOCwmIyM3JiAqbD8iLGg0Myc8LT8lOz4gJylmNS4gKCBlah06PmYkKC8kImsjJ2gmZiggIygiP2omOmcrIDw9LCsuajw7ZykrbxooIC4tOykqaA==", "l+mV+5LOke+f/w==", "l+mV+5LOke+f/6fPwpX9k/mR757AnsM=", "Oyk=", "lvCWwJPtkM1nnuqX/22U4ZPNkuie9JfplMk=", "ASE5JSgv", "Ais+PyotLGgoKGUbKyEpLDgoJQ==", "EBEPBxQJAQkJCAADEQENCQ8FFxg=", "ESY5ODs5dnIbaRlg", "E2FmaA==", "EBEPBxQaCA8CGREGGgEJFBU=", "EBEPBxQaAAQLGQMOERI=", "EBEPBxQeABwLAxoJDxIT", "EBEPBxQIBgweGQMOERI=", "EBEPBxQIBgweGQABERI=", "EBEPBxQeBgYCGRo=", "EBEPBxQDCgcJGRo=", "EBEPBxQEBhwOBQAQCxUYGQsWFw==", "KjY5PioCPSUr", "EBEPBxQEBhwOBQAQBB4DBRUW", "ISE5JSgvZDwiKzUjLzkpZi8kODM/", "c28pIyg+MDgiZi07IyFydyI9JStmKS4gKnFpLChqZyIsPXNvPj8ma3Z7KyA7L20vIys7OyIyeG07OSpmcmt2eysgOy9tIionLHVlMCwqOT0jOT5raCQpKzsrIzh2aD4hIzItciooOiIpLGUwLyE7JmElJSM9ISYqaDwtLCAud3hqeXoxJjohKXUYDBIGZhUOAAgAd2U9ITMqIHFyLyMvM2k7Mz8pKnNvLiopIi81KTAhKndveyt5LXZyfiwhISM5cGoudCBzKSx2KiQkPWUhJygmIjR2OCsnO2o1ID0nK3cvIzo4Kyc8dSk/JS9xOSQmJSBiJzkpJjlzKyIoMSo8diEiJGQgIi8iJzp3fXt6PyB8KyQ9KSQicXprdnsiLDluPjgyJix1ZSskN2M6JS8+IXJzdHU/NnY8Ki4tISkhf316PTRwPiwwM2skIycqInEpLCYzIzdtcHEkeWo6PD4qIHJsIC05LSAmfXZlf258fDsya3YVAx8Obh0NBQ8FdGgud3FyPWw4PjAkIntnLCEhIzlwanAlf30uKnYgIiQsZS8jLCgmOXZ6ZHBzKic3KCcjdntod5DonvRvluCU7JPNaJ/rneiW+5T6apDOnsOd6JXBlP9qke+cypzJbpX5ksuR5Z7BZZbLlMmR45DOZ5/DlMKV/5PgZ2iF8WUbJiQ/azooLyJmJi4gIyM/aistZyIsPD4hLTIvLWg1LyInOm0iJD1ndGg2e3NhKSU9dHVnJSkhNnBxYyM+JCR5", "lMKV65LLkeJnn8OX+pXj", "l+mV+JPgkfmf4Z/mbpTykMaR55/hZZbIlfiT5Q==", "l+mWwJLMaZHDncmWyJfla5LukPOe75f/leuR42mRwp78l+SV5JP7aZHBncmX/ZXma5HFkOBmneKW/ZXKapH8n+mcyG6V65P5keJpZp3olv9sks+R55zKnf5ulPKSzJDMZ5/BlMKUypHjaZDrnuqUwpXja5LhkuidyZf/lsCT5Wc=", "ASE5bC0lPCYj", "HDsvPyg4IDgzLyohbiMjP2ovJzIoIQ==", "GyYkP2s5PCo0JTcmPjklJCRpJC4oLm8nPmwlJT1oMScpJiptIzlqISk0ZicqKyNsOS8kJzEjIWFuDD8gaj0gImY1LiAoIGsrLSUuKGUpIT9sKmonLTBmKSYgJmI=", "cyokOmspJSk0NXhtPz9hPjglamc1MTYiKHFpJygwai4gJiklOHEkJiYifTEqNjlhKiYgLyl8KSooOW51ERIsdhkhLjosLio5LDsaG08tJyMoIiQuaHpmZwYBGRMPCGtCIycxLiwsPy4VJykqI2Vybm8+LjAoZTcnKyoiYCgpaEMsJjIkLS8+KRQjLWh6ZmdpIjl3EgUcGhgCdBAHCWosPnJqe2khJjhz", "lsiWwJPtkfpnnu2WyW2U4ZPPkP+dyZbL", "lvCV65DGk+ef4ZzIrM3Ak+WR75/pnMiX2WwPe2mRwp7vl/uUyGuTz5PLnvaX5A==", "l+aV/ZPtksRnnOyX6ZX9a5DgkPae6pbIbZX1k8+Rw57Jb5bllOyRxZDoZp3glcGU4ZLukO+dyZf9bQh6apHgn+FllsiV65LPaQEIEhoLDG2U45POaJ7Onf6U5JT6apDNn+yd+pfJbJP+kMCf6WtvluqW5JL4aJ/unehulfmSy5HlnsGc224kIi8vMWYvMigjbpXkks2ryMue8JbGlf2T4GmTy5zsrc7BluKTzZPLnOyUwm2U5JHFkfmfwZbGlsBrkOCQ9p7qlsmvzMeS7pPLnslvlcGW4mqR4J/hnf5uleOQxpPnn/dll+GWwJL0kMyezp7DbpflksxpkO2e4m+W4pfHkuOQ4J7tlMKV/2uS55HPnuqV55Xrk/tpkPSe4pfgleaSzWmRz2acypbnlP6TzWif8pzHluKU0GqSxJ/hZZfhlf1rPTspKSEpKjxjOCQnJWiew5zNluKU7JL4aCMnMS4sLD8uFSAsZ570l+ltlcmS+JDgnvRvluWU5JPOZg==", "HCs5OTtqOy02Myw9Kyk=", "C39tKCo+KComNSBvJz5sJSU9aCUpMCEq", "GyYobDwlOyMiNGUhKygoOGooaAN3ZSsvOS0pKzotZyQqOiApbCo5aQEIEhoLDG04JGo+JzUta28HK2wyJTxoIyM1IyE0KS9qPiEzLmU7JihsemcqJC4lLm8nIyguMmcgMyspbz4sKy5maSwiNikgN20tLCsgJmc1Km86JSlrLig8JiQkPCttJThqKjoiJzEqKm0tJS5pKigzKytuLDk/JSQpMy8mLiIhNXBqJjpnNiQ8OihsMiU8OmciJDsvLy04LxYhI2YsIToibDw4KCYgKiA9YDkjJiZn", "FBAMYRErZDJ3a3wQYGAR", "Iis+PyotLA==", "FA9gFipnM3hqfxpkYXBhFjF7cGs7", "PSE4OC4=", "YA==", "cA==", "OycgKQ==", "dW4=", "b4z6bDklPDwiZg==", "PDsuLy45Og==", "Kjw/Izk=", "OCE/Jy44Fi01NCo9", "DCEjOC4kPWUTPzUq", "Lj49ICIpKDwuKStgJD4jJXFpKy8nNzwrOXE+Pi9lfw==", "DC8uJC5nCicpMjcgIg==", "ISFgPz8lOy0=", "l+CV+5PtksRnn8CWxpTOk+A=", "l+CV+5PtksScymWX4ZX9a5PBkPac7Jf/bZT6kudon+md6Jbi", "l+GV/ZPkkMCf4Z38ludsk/6QzZ/hZZfmlMtrkueQ8J7ilMJtlPGRxZD2n8CWyJXmk/KR+Z7BZZfmlf2T5JDAn/ed4G6X5ZP7kedpZp36l8yU5pPOaJ/3nehuleOSwpHgn+Gd/pfKbJPike+f9GWV55TKk9FpkOCc6pf/bZThkOCQ9p7il/9tlP+S5mif4Z39bpXmks6T55/3neiXyGyS9JLEn+Gcym6V5JPlkM9p", "GysgPCQ4KDo+ZiA9PCI+", "GyYobDwlOyMiNGUnJzlsKiRpPSkjPT8rLjguLmktNTQqPQ==", "FiE4Pms4LDkyIzY7bistIiYsLGczKyo2PSkoPiwsKz9rbxwoICQrLWgzLiBvPiwrLnFpISFmLDtuJikuOjpoLyc1PysjJSUtZWgqIzY8Lyopaz86aCgoZRsrISksOCglaQ==", "cyokOmspJSk0NXhtPz9hPjglamc1MTYiKHFpJygwai4gJiklOHEkJiYifTEqNjlhKiYgLyl8KSooOW51", "Oys1OGQiPSUrfWUsJiw+OC89dTIyI2J2", "GCE/Jy44aS01NCo9", "Oys1OGQ6JSkuKH5vLSUtOTksPHozMSljdQ==", "Py8/Py4=", "Oj4hIyoudHh8ZiEgOSMgJCstdQ==", "dG45Iz8rJXU=", "dG4oNDsjOy16", "Oj4hIyoudHh8ZiEgOSMgJCstdXd9ZTshOS0nd3lzZyM9Pyc/KXZ6"];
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
export { REZA_BRAND };
const var_a = new RegExp(func_dec(0), func_dec(1));
export { var_a as REZA_CLIENT_UA_RE };
const var_b = [func_dec(2), func_dec(3), func_dec(4), func_dec(5), func_dec(6), func_dec(7), func_dec(8), func_dec(9), func_dec(10), func_dec(11), func_dec(12), func_dec(13), func_dec(14)];
export { var_b as REZA_FORMAT_PARAMS };
function func_a(var_i, var_j) {
  try {
    const var_k = var_j[func_dec(15)];
    const var_l = String(var_k[func_dec(17)](func_dec(18)) || func_dec(19))[func_dec(16)]();
    const var_m = String(var_k[func_dec(17)](func_dec(2)) || var_k[func_dec(17)](func_dec(3)) || func_dec(19))[func_dec(16)]();
    if (var_l === func_dec(20) || var_m === func_dec(20)) return true;
    for (const var_q of var_b) {
      if (var_k[func_dec(21)](var_q)) return false;
    }
    const var_n = String(var_i[func_dec(22)][func_dec(17)](func_dec(23)) || func_dec(19));
    if (var_a[func_dec(24)](var_n)) return false;
    const var_o = String(var_i[func_dec(22)][func_dec(17)](func_dec(25)) || func_dec(19))[func_dec(16)]();
    const var_p = String(var_i[func_dec(22)][func_dec(17)](func_dec(26)) || func_dec(19))[func_dec(16)]();
    return var_p === func_dec(27) || var_o[func_dec(28)](func_dec(29));
  } catch (var_r) {
    return false;
  }
}
export { func_a as isPortalBrowserRequest };
function func_b(var_s) {
  return String(var_s == null ? func_dec(19) : var_s)[func_dec(30)](new RegExp(func_dec(31), func_dec(32)), var_t => ({
    [func_dec(33)]: func_dec(34),
    [func_dec(35)]: func_dec(36),
    [func_dec(37)]: func_dec(38),
    [func_dec(39)]: func_dec(40),
    [func_dec(41)]: func_dec(42)
  })[var_t]);
}
function func_c(var_u) {
  return JSON[func_dec(43)](var_u)[func_dec(30)](new RegExp(func_dec(35), func_dec(32)), func_dec(44))[func_dec(30)](new RegExp(func_dec(45), func_dec(32)), func_dec(45))[func_dec(30)](new RegExp(func_dec(46), func_dec(32)), func_dec(46));
}
function func_d(var_v) {
  try {
    return String(var_v)[func_dec(30)](new RegExp(func_dec(47), func_dec(32)), var_w => func_dec(48)[Number(var_w)]);
  } catch (var_x) {
    return String(var_v);
  }
}
function func_e() {
  return String(REZA_PORTAL_CSS || func_dec(19))[func_dec(30)](new RegExp(func_dec(49), func_dec(32)), () => String(REZA_FONT_AR || func_dec(19)))[func_dec(30)](new RegExp(func_dec(50), func_dec(32)), () => String(REZA_FONT_LAT || func_dec(19)));
}
function func_f(var_y, var_z) {
  return String(var_y || func_dec(19))[func_dec(30)](new RegExp(func_dec(51), func_dec(32)), var_aa => Object[func_dec(54)][func_dec(53)][func_dec(52)](var_z, var_aa) ? var_z[var_aa] : var_aa);
}
function func_g(var_ab) {
  const var_ac = String(var_ab || func_dec(19))[func_dec(16)]();
  if (var_ac === func_dec(55)) return {
    [func_dec(56)]: func_dec(55),
    [func_dec(57)]: func_dec(58)
  };
  if (var_ac === func_dec(59)) return {
    [func_dec(56)]: func_dec(59),
    [func_dec(57)]: func_dec(60)
  };
  if (var_ac === func_dec(61)) return {
    [func_dec(56)]: func_dec(61),
    [func_dec(57)]: func_dec(62)
  };
  if (var_ac === func_dec(63) || var_ac === func_dec(64)) return {
    [func_dec(56)]: func_dec(63),
    [func_dec(57)]: func_dec(65)
  };
  return {
    [func_dec(56)]: func_dec(66),
    [func_dec(57)]: (var_ac[func_dec(68)]() || func_dec(69))[func_dec(67)](0, 12)
  };
}
export { func_g as proxyNameLabel };
async function func_h(var_ad, var_ae, var_af = false) {
  const var_ag = [];
  try {
    const var_ah = await buildUriProfileEntries(var_ad, var_ae, var_af);
    if (!Array[func_dec(70)](var_ah)) return var_ag;
    var_ah[func_dec(71)]((var_ai, var_aj) => {
      if (!var_ai || typeof var_ai[func_dec(72)] !== func_dec(73) || !var_ai[func_dec(72)]) return;
      const var_ak = func_g(var_ai[func_dec(74)]);
      var_ag[func_dec(75)]({
        [func_dec(76)]: String(var_ai[func_dec(76)] || func_dec(77) + (var_aj + 1)),
        [func_dec(74)]: var_ak[func_dec(57)],
        [func_dec(56)]: var_ak[func_dec(56)],
        [func_dec(57)]: String(var_ai[func_dec(57)] || func_dec(19)),
        [func_dec(72)]: var_ai[func_dec(72)]
      });
    });
  } catch (var_al) {}
  return var_ag;
}
export { func_h as collectPortalConfigs };
function func_i(var_am) {
  const var_an = var_am && typeof var_am === func_dec(78) ? var_am : {};
  let var_ao = 0;
  let var_ap = 0;
  let var_aq = null;
  let var_ar = 0;
  let var_as = 0;
  let var_at = func_dec(19);
  let var_au = Date[func_dec(79)]();
  let var_av = func_dec(19);
  try {
    var_au = Date[func_dec(79)]();
    var_av = new Date()[func_dec(81)]()[func_dec(80)](func_dec(82))[0];
    var_at = String(var_an[func_dec(83)] || state[func_dec(84)] || func_dec(19));
    const var_bd = var_at[func_dec(30)](new RegExp(func_dec(85), func_dec(32)), func_dec(19))[func_dec(16)]();
    const var_be = state[func_dec(86)] && state[func_dec(86)][func_dec(87)] ? state[func_dec(86)][func_dec(87)] : null;
    const var_bf = var_be && var_bd ? var_be[var_bd] : null;
    if (var_bf) {
      var_ao = Math[func_dec(88)](0, Number(usageTotalBytes(var_bf)) || 0);
      var_ap = Math[func_dec(88)](0, Number(usageDailyBytes(var_bf, var_av)) || 0);
      if (var_ao > 0 || (Number(var_bf[func_dec(89)]) || 0) > 0) var_aq = var_bf[func_dec(90)] || null;
    }
    var_ar = var_an[func_dec(91)] ? Math[func_dec(88)](0, Math[func_dec(92)](limitReqToBytes(var_an[func_dec(91)]))) : 0;
    var_as = var_an[func_dec(93)] ? Math[func_dec(88)](0, Math[func_dec(92)](limitReqToBytes(var_an[func_dec(93)]))) : 0;
  } catch (var_bg) {}
  const var_aw = Number(var_an[func_dec(94)]) || 0;
  const var_ax = Number(var_an[func_dec(95)]) || 0;
  let var_ay = func_dec(96);
  if (var_aw && var_au > var_aw) var_ay = func_dec(97);else if (var_an[func_dec(98)]) var_ay = func_dec(99);else if (var_ar > 0 && var_ao >= var_ar) var_ay = func_dec(99);else if (var_as > 0 && var_ap >= var_as) var_ay = func_dec(99);
  let var_az = null;
  if (var_aw) {
    try {
      var_az = Math[func_dec(88)](0, Math[func_dec(100)]((var_aw - var_au) / 86400000));
    } catch (var_bh) {
      var_az = 0;
    }
  }
  let var_ba = null;
  let var_bb = null;
  try {
    var_ba = var_aw ? new Date(var_aw)[func_dec(81)]() : null;
  } catch (var_bi) {}
  try {
    var_bb = var_ax ? new Date(var_ax)[func_dec(81)]() : null;
  } catch (var_bj) {}
  const var_bc = var_ar > 0 ? Math[func_dec(88)](0, var_ar - var_ao) : null;
  return {
    [func_dec(76)]: String(var_an[func_dec(76)] || func_dec(101)),
    [func_dec(102)]: var_at,
    [func_dec(103)]: var_ay,
    [func_dec(104)]: var_ba,
    [func_dec(95)]: var_bb,
    [func_dec(90)]: var_aq,
    [func_dec(105)]: var_az,
    [func_dec(106)]: var_ar,
    [func_dec(107)]: var_as,
    [func_dec(108)]: Math[func_dec(92)](var_ao),
    [func_dec(109)]: Math[func_dec(92)](var_ap),
    [func_dec(110)]: var_bc === null ? null : Math[func_dec(92)](var_bc),
    [func_dec(111)]: var_ar > 0 ? Number((var_ar / 1073741824)[func_dec(112)](2)) : null,
    [func_dec(113)]: var_as > 0 ? Number((var_as / 1073741824)[func_dec(112)](2)) : null,
    [func_dec(114)]: String(var_an[func_dec(114)] || func_dec(19)),
    [func_dec(115)]: String(var_an[func_dec(115)] || func_dec(19))
  };
}
export { func_i as computePortalUserModel };
function func_j(var_bk) {
  const var_bl = {};
  try {
    (Array[func_dec(70)](var_bk) ? var_bk : [])[func_dec(71)](var_bp => {
      if (var_bp && var_bp[func_dec(74)]) var_bl[var_bp[func_dec(74)]] = (var_bl[var_bp[func_dec(74)]] || 0) + 1;
    });
  } catch (var_bq) {}
  const var_bm = Object[func_dec(117)](var_bl)[func_dec(116)]((var_br, var_bs) => var_bl[var_bs] - var_bl[var_br]);
  const var_bn = var_bm[func_dec(118)] ? var_bm[func_dec(118)] > 3 ? var_bm[func_dec(67)](0, 3)[func_dec(119)](func_dec(120)) + func_dec(121) + func_d(var_bm[func_dec(118)] - 3) : var_bm[func_dec(119)](func_dec(120)) : func_dec(122);
  const var_bo = var_bm[func_dec(118)] ? var_bm[func_dec(118)] > 3 ? var_bm[func_dec(67)](0, 3)[func_dec(119)](func_dec(120)) + func_dec(121) + (var_bm[func_dec(118)] - 3) : var_bm[func_dec(119)](func_dec(120)) : func_dec(122);
  return {
    [func_dec(123)]: var_bm,
    [func_dec(124)]: var_bn,
    [func_dec(125)]: var_bo
  };
}
export { func_j as buildProtocolSummary };
function func_k(var_bt, var_bu) {
  const var_bv = func_dec(126);
  const var_bw = func_dec(127);
  return func_dec(128) + func_dec(129) + func_dec(130) + func_b(var_bt[func_dec(76)]) + func_dec(131) + func_dec(132) + func_b(var_bt[func_dec(56)]) + func_dec(133) + func_b(var_bt[func_dec(74)]) + func_dec(134) + func_b(var_bt[func_dec(57)] || var_bt[func_dec(74)]) + func_dec(135) + func_dec(136) + func_dec(137) + func_dec(138) + var_bu + func_dec(139) + var_bv + func_dec(140) + func_dec(141) + var_bu + func_dec(142) + var_bw + func_dec(140) + func_dec(136) + func_dec(136);
}
const var_c = {
  [func_dec(96)]: func_dec(143),
  [func_dec(99)]: func_dec(144),
  [func_dec(97)]: func_dec(145)
};
const var_d = func_dec(146);
const var_e = func_dec(147);
const var_f = func_dec(148);
const var_g = func_dec(149);
const var_h = func_dec(150);
function func_l(var_bx) {
  try {
    const var_by = Number(var_bx) || 0;
    if (var_by >= 1073741824) return func_d((var_by / 1073741824)[func_dec(112)](2)[func_dec(30)](new RegExp(func_dec(151), func_dec(19)), func_dec(19))) + func_dec(152) + var_e;
    if (var_by >= 1048576) return func_d((var_by / 1048576)[func_dec(112)](1)[func_dec(30)](new RegExp(func_dec(153), func_dec(19)), func_dec(19))) + func_dec(152) + var_f;
    if (var_by >= 1024) return func_d((var_by / 1024)[func_dec(112)](1)[func_dec(30)](new RegExp(func_dec(153), func_dec(19)), func_dec(19))) + func_dec(152) + var_g;
    return func_d(String(Math[func_dec(92)](var_by))) + func_dec(152) + var_h;
  } catch (var_bz) {
    return func_dec(122);
  }
}
function func_m(var_ca) {
  try {
    const var_cb = var_ca && typeof var_ca === func_dec(78) ? var_ca : {};
    const var_cc = var_cb[func_dec(154)] && typeof var_cb[func_dec(154)] === func_dec(78) ? var_cb[func_dec(154)] : {};
    const var_cd = Array[func_dec(70)](var_cb[func_dec(155)]) ? var_cb[func_dec(155)] : [];
    const var_ce = [func_dec(96), func_dec(99), func_dec(97)][func_dec(28)](var_cc[func_dec(103)]) ? var_cc[func_dec(103)] : func_dec(99);
    const var_cf = var_c[var_ce] || func_dec(156);
    const var_cg = var_cc[func_dec(104)] ? var_cc[func_dec(105)] === null || var_cc[func_dec(105)] === undefined ? func_dec(122) : func_d(String(Math[func_dec(88)](1, Number(var_cc[func_dec(105)]) || 0))) + func_dec(152) + var_d : func_dec(157);
    const var_ch = Number(var_cc[func_dec(106)]) || 0;
    const var_ci = var_ch > 0 ? func_l(var_ch) : func_dec(157);
    const var_cj = var_cc[func_dec(110)] === null || var_cc[func_dec(110)] === undefined ? func_dec(157) : func_l(var_cc[func_dec(110)]);
    const var_ck = func_l(Number(var_cc[func_dec(108)]) || 0);
    const var_cl = func_d(var_cd[func_dec(118)]) + func_dec(158);
    const var_cm = var_cb[func_dec(159)] && Array[func_dec(70)](var_cb[func_dec(159)][func_dec(123)]) ? var_cb[func_dec(159)][func_dec(123)] : func_j(var_cd)[func_dec(123)];
    const var_cn = var_cm[func_dec(118)] ? var_cm[func_dec(119)](func_dec(120)) : func_dec(122);
    const var_co = var_cb[func_dec(159)] && var_cb[func_dec(159)][func_dec(124)] || func_dec(122);
    const var_cp = var_cd[func_dec(118)] ? var_cd[func_dec(160)]((var_cv, var_cw) => func_k(var_cv, var_cw))[func_dec(119)](func_dec(19)) : func_dec(161);
    const var_cq = var_ce === func_dec(96) ? func_dec(96) : var_ce === func_dec(97) ? func_dec(97) : func_dec(99);
    const var_cr = var_ce === func_dec(96) ? func_dec(162) : var_ce === func_dec(97) ? func_dec(163) : func_dec(164);
    const var_cs = String(var_cb[func_dec(165)] || REZA_BRAND[func_dec(166)])[func_dec(68)]();
    const var_ct = {
      [func_dec(167)]: func_b(var_cs),
      [func_dec(168)]: func_b(var_cb[func_dec(169)] || REZA_BRAND[func_dec(169)]),
      [func_dec(170)]: func_b(var_cc[func_dec(76)] || func_dec(122)),
      [func_dec(171)]: func_b(var_cb[func_dec(172)] || func_dec(19)),
      [func_dec(173)]: func_b(var_cq),
      [func_dec(174)]: func_b(var_cr),
      [func_dec(175)]: func_b(var_cf),
      [func_dec(176)]: func_b(var_cl),
      [func_dec(177)]: func_b(var_cg),
      [func_dec(178)]: func_b(var_cg),
      [func_dec(179)]: func_b(var_cj),
      [func_dec(180)]: func_b(var_ck),
      [func_dec(181)]: func_b(var_ci),
      [func_dec(182)]: func_b(var_cf),
      [func_dec(183)]: func_b(var_cl),
      [func_dec(184)]: func_dec(122),
      [func_dec(185)]: func_dec(186),
      [func_dec(187)]: func_dec(122),
      [func_dec(188)]: func_dec(186),
      [func_dec(189)]: func_b(var_cc[func_dec(102)] ? String(var_cc[func_dec(102)])[func_dec(67)](0, 8) + func_dec(190) + String(var_cc[func_dec(102)])[func_dec(67)](-4) : func_dec(122)),
      [func_dec(191)]: func_b(var_co),
      [func_dec(192)]: func_b(var_cn),
      [func_dec(193)]: var_co[func_dec(118)] > 11 ? func_dec(194) : func_dec(19),
      [func_dec(195)]: var_cp,
      [func_dec(196)]: func_e(),
      [func_dec(197)]: func_c(var_cb),
      [func_dec(198)]: String(REZA_QR_JS || func_dec(19)) + func_dec(199) + String(REZA_PORTAL_JS || func_dec(19))
    };
    const var_cu = func_f(REZA_PORTAL_HTML, var_ct);
    if (!var_cu || var_cu[func_dec(118)] < 500) throw new Error(func_dec(200));
    return var_cu;
  } catch (var_cx) {
    return func_n({
      [func_dec(201)]: func_dec(163),
      [func_dec(202)]: func_dec(203),
      [func_dec(204)]: {
        [func_dec(205)]: func_dec(206),
        [func_dec(207)]: func_dec(208),
        [func_dec(209)]: func_dec(210)
      },
      [func_dec(211)]: {
        [func_dec(205)]: func_dec(212),
        [func_dec(207)]: func_dec(213),
        [func_dec(209)]: func_dec(214)
      }
    });
  }
}
export { func_m as renderRezaPortal };
function func_n(var_cy) {
  try {
    const var_cz = var_cy && typeof var_cy === func_dec(78) ? var_cy : {};
    const var_da = var_cz[func_dec(204)] && typeof var_cz[func_dec(204)] === func_dec(78) ? var_cz[func_dec(204)] : {};
    const var_db = var_cz[func_dec(211)] && typeof var_cz[func_dec(211)] === func_dec(78) ? var_cz[func_dec(211)] : {};
    const var_dc = {
      [func_dec(204)]: {
        [func_dec(205)]: var_da[func_dec(205)] || func_dec(215),
        [func_dec(207)]: var_da[func_dec(207)] || func_dec(216),
        [func_dec(209)]: var_da[func_dec(209)] || func_dec(19),
        [func_dec(217)]: var_da[func_dec(217)] || func_dec(218)
      },
      [func_dec(211)]: {
        [func_dec(205)]: var_db[func_dec(205)] || func_dec(219),
        [func_dec(207)]: var_db[func_dec(207)] || func_dec(219),
        [func_dec(209)]: var_db[func_dec(209)] || func_dec(19),
        [func_dec(217)]: var_db[func_dec(217)] || func_dec(220)
      }
    };
    const var_dd = {
      [func_dec(167)]: func_b(REZA_BRAND[func_dec(166)]),
      [func_dec(168)]: func_b(var_cz[func_dec(169)] || REZA_BRAND[func_dec(169)]),
      [func_dec(221)]: func_b(String(var_cz[func_dec(169)] || REZA_BRAND[func_dec(169)])[func_dec(30)](new RegExp(func_dec(222), func_dec(1)), func_dec(19))[func_dec(30)](new RegExp(func_dec(223), func_dec(19)), func_dec(19))),
      [func_dec(224)]: func_b(var_da[func_dec(207)] || func_dec(219)),
      [func_dec(225)]: func_b(var_da[func_dec(205)] || func_dec(215)),
      [func_dec(226)]: func_b(var_da[func_dec(207)] || func_dec(215)),
      [func_dec(227)]: func_b(var_da[func_dec(209)] || func_dec(19)),
      [func_dec(228)]: func_b(var_db[func_dec(209)] || func_dec(19)),
      [func_dec(229)]: func_b(var_cz[func_dec(201)] || func_dec(164)),
      [func_dec(230)]: var_cz[func_dec(202)] || func_dec(203),
      [func_dec(231)]: var_cz[func_dec(232)] ? String(var_cz[func_dec(232)]) : func_dec(19),
      [func_dec(233)]: func_c(var_dc),
      [func_dec(196)]: func_e()
    };
    const var_de = func_f(REZA_NOTICE_HTML, var_dd);
    if (!var_de || var_de[func_dec(118)] < 300) throw new Error(func_dec(234));
    return var_de;
  } catch (var_df) {
    return func_dec(235);
  }
}
export { func_n as renderNoticePage };
function func_o() {
  return func_n({
    [func_dec(201)]: func_dec(164),
    [func_dec(204)]: {
      [func_dec(205)]: func_dec(236),
      [func_dec(207)]: func_dec(237),
      [func_dec(209)]: func_dec(238)
    },
    [func_dec(211)]: {
      [func_dec(205)]: func_dec(239),
      [func_dec(207)]: func_dec(240),
      [func_dec(209)]: func_dec(241)
    }
  });
}
export { func_o as renderNotFoundPage };
function func_p() {
  const var_dg = func_dec(242);
  return func_n({
    [func_dec(201)]: func_dec(164),
    [func_dec(232)]: var_dg,
    [func_dec(204)]: {
      [func_dec(205)]: func_dec(243),
      [func_dec(207)]: func_dec(244),
      [func_dec(209)]: func_dec(245)
    },
    [func_dec(211)]: {
      [func_dec(205)]: func_dec(246),
      [func_dec(207)]: func_dec(247),
      [func_dec(209)]: func_dec(248)
    }
  });
}
export { func_p as renderSetupGuidePage };
function func_q(var_dh) {
  try {
    const var_di = var_dh && typeof var_dh === func_dec(78) ? var_dh : {};
    const var_dj = String(var_di[func_dec(76)] || func_dec(212))[func_dec(67)](0, 60)[func_dec(30)](new RegExp(func_dec(249), func_dec(32)), func_dec(19));
    const var_dk = String(var_di[func_dec(250)] || func_dec(19))[func_dec(30)](new RegExp(func_dec(251), func_dec(32)), func_dec(190))[func_dec(67)](0, 180);
    const var_dl = String(var_di[func_dec(252)] || func_dec(253))[func_dec(80)](func_dec(254))[0][func_dec(67)](0, 120);
    const var_dm = String(var_di[func_dec(255)] || new Date()[func_dec(81)]());
    const var_dn = func_b(var_dj + func_dec(256) + var_dk + func_dec(257) + var_dl + func_dec(120) + var_dm);
    const var_do = Boolean(var_di[func_dec(13)]);
    if (var_do) {
      return new Response(JSON[func_dec(43)]({
        [func_dec(258)]: false,
        [func_dec(259)]: func_dec(260),
        [func_dec(250)]: var_dj,
        [func_dec(252)]: var_dl,
        [func_dec(255)]: var_dm
      }), {
        [func_dec(103)]: 500,
        [func_dec(22)]: {
          [func_dec(261)]: func_dec(262),
          [func_dec(263)]: func_dec(264)
        }
      });
    }
    const var_dp = func_n({
      [func_dec(201)]: func_dec(163),
      [func_dec(204)]: {
        [func_dec(205)]: func_dec(265),
        [func_dec(207)]: func_dec(266),
        [func_dec(209)]: func_dec(267)
      },
      [func_dec(211)]: {
        [func_dec(205)]: func_dec(268),
        [func_dec(207)]: func_dec(269),
        [func_dec(209)]: func_dec(270)
      },
      [func_dec(232)]: func_dec(271) + var_dn + func_dec(136)
    });
    return new Response(var_dp, {
      [func_dec(103)]: 500,
      [func_dec(22)]: {
        [func_dec(261)]: func_dec(272),
        [func_dec(263)]: func_dec(264)
      }
    });
  } catch (var_dq) {
    return new Response(func_dec(273), {
      [func_dec(103)]: 500,
      [func_dec(22)]: {
        [func_dec(261)]: func_dec(274)
      }
    });
  }
}
export { func_q as renderWorkerErrorPage };
function func_r(var_dr) {
  try {
    const var_ds = var_dr && typeof var_dr === func_dec(78) ? var_dr : {};
    const var_dt = Math[func_dec(88)](0, Math[func_dec(92)](Number(var_ds[func_dec(108)]) || 0));
    const var_du = Math[func_dec(88)](0, Math[func_dec(92)](Number(var_ds[func_dec(106)]) || 0));
    let var_dv = 0;
    if (var_ds[func_dec(104)]) {
      const var_dw = Date[func_dec(275)](var_ds[func_dec(104)]);
      if (isFinite(var_dw)) var_dv = Math[func_dec(88)](0, Math[func_dec(92)](var_dw / 1000));
    }
    return func_dec(276) + var_dt + func_dec(277) + var_du + func_dec(278) + var_dv;
  } catch (var_dx) {
    return func_dec(279);
  }
}
export { func_r as buildSubscriptionUserinfo };