import JSEncrypt from 'jsencrypt/bin/jsencrypt.min'
import CryptoJS from 'crypto-js'  // aes加密 cbc模式


// 密钥对生成 http://web.chacuo.net/netrsakeypair

const publicKey = 'MFwwDQYJKoZIhvcNAQEBBQADSwAwSAJBAKoR8mX0rGKLqzcWmOzbfj64K8ZIgOdH\n' +
  'nzkXSOVOZbFu/TJhZ7rFAN+eaGkl3C4buccQd/EjEsj9ir7ijT7h96MCAwEAAQ=='

const privateKey = 'MIIBVAIBADANBgkqhkiG9w0BAQEFAASCAT4wggE6AgEAAkEAqhHyZfSsYourNxaY\n' +
  '7Nt+PrgrxkiA50efORdI5U5lsW79MmFnusUA355oaSXcLhu5xxB38SMSyP2KvuKN\n' +
  'PuH3owIDAQABAkAfoiLyL+Z4lf4Myxk6xUDgLaWGximj20CUf+5BKKnlrK+Ed8gA\n' +
  'kM0HqoTt2UZwA5E2MzS4EI2gjfQhz5X28uqxAiEA3wNFxfrCZlSZHb0gn2zDpWow\n' +
  'cSxQAgiCstxGUoOqlW8CIQDDOerGKH5OmCJ4Z21v+F25WaHYPxCFMvwxpcw99Ecv\n' +
  'DQIgIdhDTIqD2jfYjPTY8Jj3EDGPbH2HHuffvflECt3Ek60CIQCFRlCkHpi7hthh\n' +
  'YhovyloRYsM+IS9h/0BzlEAuO0ktMQIgSPT3aFAgJYwKpqRYKlLDVcflZFCKY7u3\n' +
  'UP8iWi1Qw0Y='

// 加密
export function encrypt(txt) {
  const encryptor = new JSEncrypt()
  encryptor.setPublicKey(publicKey) // 设置公钥
  return encryptor.encrypt(txt) // 对数据进行加密
}

// 解密
export function decrypt(txt) {
  const encryptor = new JSEncrypt()
  encryptor.setPrivateKey(privateKey) // 设置私钥
  return encryptor.decrypt(txt) // 对数据进行解密
}


const KEY = CryptoJS.enc.Utf8.parse('XvnKyU5mRe2eF4yqD/XhQ9+G8pTbCDAl/ZR/oh3mUyU=')   // 16 字节 KEY
// 加密
export function encryptCBC(plainText) {
  // 生成随机16字节IV
  const iv = CryptoJS.lib.WordArray.random(16)
  // 生成随机16字节Salt
  const salt = CryptoJS.lib.WordArray.random(16)
  
  // 转换数据
  const srcs = CryptoJS.enc.Utf8.parse(typeof plainText === 'object' ? JSON.stringify(plainText) : plainText)
  
  const encrypted = CryptoJS.AES.encrypt(srcs, KEY, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  })

  return {
    data: encrypted.toString(),
    salt: CryptoJS.enc.Base64.stringify(salt),
    iv: CryptoJS.enc.Base64.stringify(iv)
  }
}

// 解密
export function decryptCBC(resData) {
  const { data, iv } = resData
  const ivHex = CryptoJS.enc.Base64.parse(iv)
  
  const decrypt = CryptoJS.AES.decrypt(data, KEY, {
    iv: ivHex,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7
  })
  
  const decryptedStr = decrypt.toString(CryptoJS.enc.Utf8)
  try {
    return JSON.parse(decryptedStr)
  } catch (e) {
    return decryptedStr
  }
}