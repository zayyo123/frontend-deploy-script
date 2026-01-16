import JSEncrypt from 'jsencrypt/bin/jsencrypt.min'

// 密钥对生成 http://web.chacuo.net/netrsakeypair

const publicKey2 = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAyWOKIqdZ3wUO2jUzk0Jz' +
  '6FmQtcn2wuSGSO9cQQngAbJsI6355t39fICls5mD4pQf7N9jw3EqLPWXweem68yk' +
  '/YW8tLaYTDjpwGCcLV2ZhMT5525ID/X3+UHBJG/7mw6BUuLriqy1qiWacI6Yry6v' +
  'ibPURAw/X+B2wOB/INXcPmx5kOY1trdRmQ73TvQcUtvoYAe/JvPc52ywnWmvleQA' +
  'vKf2V6yVj5ASP+69rraVLnv64/HuqF+dqMj2yqPSK0dDc8Nj426OU4PxWG7P2XjB' +
  'HmtdKDh7dZ2zMqMHkHsAC0nWivFsfTJe8Y5/3w11l0PPksHp/I/WYMpXYSPrnOdS' +
  '+QIDAQAB'

const publicKey1 = 'MFwwDQYJKoZIhvcNAQEBBQADSwAwSAJBAKoR8mX0rGKLqzcWmOzbfj64K8ZIgOdH\n' +
  'nzkXSOVOZbFu/TJhZ7rFAN+eaGkl3C4buccQd/EjEsj9ir7ijT7h96MCAwEAAQ=='

const privateKey1 = 'MIIBVAIBADANBgkqhkiG9w0BAQEFAASCAT4wggE6AgEAAkEAqhHyZfSsYourNxaY\n' +
  '7Nt+PrgrxkiA50efORdI5U5lsW79MmFnusUA355oaSXcLhu5xxB38SMSyP2KvuKN\n' +
  'PuH3owIDAQABAkAfoiLyL+Z4lf4Myxk6xUDgLaWGximj20CUf+5BKKnlrK+Ed8gA\n' +
  'kM0HqoTt2UZwA5E2MzS4EI2gjfQhz5X28uqxAiEA3wNFxfrCZlSZHb0gn2zDpWow\n' +
  'cSxQAgiCstxGUoOqlW8CIQDDOerGKH5OmCJ4Z21v+F25WaHYPxCFMvwxpcw99Ecv\n' +
  'DQIgIdhDTIqD2jfYjPTY8Jj3EDGPbH2HHuffvflECt3Ek60CIQCFRlCkHpi7hthh\n' +
  'YhovyloRYsM+IS9h/0BzlEAuO0ktMQIgSPT3aFAgJYwKpqRYKlLDVcflZFCKY7u3\n' +
  'UP8iWi1Qw0Y='

const privateKey2 = `
MIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDJY4oip1nfBQ7a
NTOTQnPoWZC1yfbC5IZI71xBCeABsmwjrfnm3f18gKWzmYPilB/s32PDcSos9ZfB
56brzKT9hby0tphMOOnAYJwtXZmExPnnbkgP9ff5QcEkb/ubDoFS4uuKrLWqJZpw
jpivLq+Js9REDD9f4HbA4H8g1dw+bHmQ5jW2t1GZDvdO9BxS2+hgB78m89znbLCd
aa+V5AC8p/ZXrJWPkBI/7r2utpUue/rj8e6oX52oyPbKo9IrR0Nzw2Pjbo5Tg/FY
bs/ZeMEea10oOHt1nbMyoweQewALSdaK8Wx9Ml7xjn/fDXWXQ8+Swen8j9Zgyldh
I+uc51L5AgMBAAECggEAEvTTinhD94ANgjjuiEKhsCnpGxF+EKGL6dbdEVKtgx9h
OjkMvEBiVUszPbz6KvRcLnLnHD0dVhLOhH4qikjOsX36kayb2JXlW9pELSmBszuK
1e/dqOHzY+Mee/BuB64FepC5UOn5piDIwSZNBTVg6NZ0aSzZdMwHRZfEI6o5w2bN
5z0nqhM1Itz//paQMmr0ckj84f6cv8HO9eF1bKFUwcfyV9IO34dTPNAPyLFnaAjG
IMekPdbzOKSsjKdAE9nXVJWWL6+sHoymLqfULSELcqo65I35jGXp9JmC8RWiq/SH
IKxGowSXKOGD6MbNQXl4ea7YKwQcg/tzLKcAej+78QKBgQD18ACbXupGIW6soaMa
ii6GsKjeBbKLB7320JU9DvInqhVKXfFryQXtAfTh+S34xgSGCWnNWeiaR1zlcuGE
QvVH34UcrbqVrMvBjiHs5J7fnaUjKp2ilermpMPdgUETPtoOIabGyeyc7gk53qo/
oIk/ZeITGYa0Udw+/5YLMHWpKQKBgQDRoOzzwgGqrIataLYp5fgRuQWT5X37EbZC
VqEnGtXXTeBeH5JUsnYsb7cdMEi26FOtid+FKymPAl+yxkiNooXb4JAPjyNzLrBl
ZNNGyygSTp76DisXmrQLfdQlChJxpxsDY1spR8LD4zeOH9sCyNO5TJzd4+6OmW7p
MrM5qUcFUQKBgGfUDy2JALbi3mqbQtStib7rTh+NoDb56cUNgjPo32rHb32Z85Zh
o9LPhKbyH+prDvXXe4dqcbzQa/OicHr6GbtiLjxRS/hsnwj0DHaKflhBoboa/7no
OOduoBIfw21wl3Zn1pUOIoqOI+7+hjmeeNL/HFab7DasaKNgG+RVbRchAoGAF0A3
J+47yxdptLApjEoikqyn7riEmaVkRsVfCHxUfZX4rdfonhZRPyqA7+7cEdWA+n2R
Wi7oZCFKRgTyJSuCl1m4ANHKh8sE66ocOPzti+JGhcuugea505B4SEdutkZnm5+Y
i+KWuq1oCw6DdzKZMTNLLt1KJ2zjPWBPOrUI2JECgYAV4CN7XHbf1urpqTAjmfw5
x/+snEgFijkpoPyd7zcD4ABjhPGwsHqjgT1KKjkn6xS7KFIOk3ecLymIO6y7hkHK
XEIB9FBhSKXaN+CIdndDPRezKJXr50xOaUiSG7Se72xMBv46Ca4r5OX+Ku+kHI78
BC5R+uTzAdbCdsXIZ4HhRw==
`

// 加密
export function encrypt(txt, booleans = false) {
  const encryptor = new JSEncrypt()
  !booleans ? encryptor.setPublicKey(publicKey1) : encryptor.setPublicKey(publicKey2)
  // 设置公钥
  return encryptor.encrypt(txt) // 对数据进行加密
}

// 解密
export function decrypt(txt, booleans = false) {
  const encryptor = new JSEncrypt()
  !booleans ? encryptor.setPrivateKey(privateKey1) : encryptor.setPrivateKey(privateKey2)
  return encryptor.decrypt(txt) // 对数据进行解密
}

