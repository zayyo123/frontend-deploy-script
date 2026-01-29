import JSEncrypt from 'jsencrypt/bin/jsencrypt.min'
import CryptoJS from 'crypto-js'

// 密钥对生成 http://web.chacuo.net/netrsakeypair

const publicKey2 = `MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAnk0hls1qJvdwEM2ILyel0T0XyOCw6lID5iGs1hkwxF0wahjeXtJSOJZ1iRfo92UYxzlmqfW7E+sHWm48yqrlNf2tsZfRvEuWxrGqDpTi/P8OI4fezlg7N0FMtt3Fo416H1rOMRvNfMJywS1qGFwjUcZqP45FdfgCCnLXgTD52XIaVsFlgaOFr4LZQmW6fHMgaVeEGXIGaMq7MyvzRbJrqgqfqHT4SYYfCMJvwxy6eiStOSSZhcFHtKGqtMGxbTDQG0JyQqYLQjHUtAIdz3Q7IEMkmcp4tuupKt3f/SA1Yqx0+NGH6uf9d4Ai1jlB39w5CGz6fWVxl/YUKYvulMtaEwIDAQAB`

const publicKey1 = `MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAnk0hls1qJvdwEM2ILyel0T0XyOCw6lID5iGs1hkwxF0wahjeXtJSOJZ1iRfo92UYxzlmqfW7E+sHWm48yqrlNf2tsZfRvEuWxrGqDpTi/P8OI4fezlg7N0FMtt3Fo416H1rOMRvNfMJywS1qGFwjUcZqP45FdfgCCnLXgTD52XIaVsFlgaOFr4LZQmW6fHMgaVeEGXIGaMq7MyvzRbJrqgqfqHT4SYYfCMJvwxy6eiStOSSZhcFHtKGqtMGxbTDQG0JyQqYLQjHUtAIdz3Q7IEMkmcp4tuupKt3f/SA1Yqx0+NGH6uf9d4Ai1jlB39w5CGz6fWVxl/YUKYvulMtaEwIDAQAB`

const privateKey1 = `MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCeTSGWzWom93AQzYgvJ6XRPRfI4LDqUgPmIazWGTDEXTBqGN5e0lI4lnWJF+j3ZRjHOWap9bsT6wdabjzKquU1/a2xl9G8S5bGsaoOlOL8/w4jh97OWDs3QUy23cWjjXofWs4xG818wnLBLWoYXCNRxmo/jkV1+AIKcteBMPnZchpWwWWBo4WvgtlCZbp8cyBpV4QZcgZoyrszK/NFsmuqCp+odPhJhh8Iwm/DHLp6JK05JJmFwUe0oaq0wbFtMNAbQnJCpgtCMdS0Ah3PdDsgQySZyni266kq3d/9IDVirHT40Yfq5/13gCLWOUHf3DkIbPp9ZXGX9hQpi+6Uy1oTAgMBAAECggEAHSUSRBN5scboqQ9OPXBNRSK8WE2WBO4orZwRmDF3GxAVM9N0TXznimeZKC5ww+unDjbxQeVuFhK1fd7B7oZcQP59li7ffI1mKxrWtmyPBglnbv869D6mWFv7Zcea9au8ij1LrRrzUD70pcBYwjdkgU/Ii/8Dpt6McaQHLU/5ECF4yjGJcNihmlXKyb6MlpONbGelpKLg/LBnxn6ZgvgqCJGlV9gY/jqV29iUdwzNtJmYMtK6hnh3TL3cbX6Xtnj/GhPv3D9yKM14ysAk2uVwKlQhDSpj4ArMpa9bRQO/cw/jUllMxqWfLMUQDh4JYhFdOgMXjKjv+bgK/tb4meKz0QKBgQDsEnwmTBPzoA93f76LeD+d5cJFJOo3XOLhI4FxFyQ0YCK49eteU+KBOI7D0gUcQ+8SeIHju9gG5aLyR2N8hnv8CpDyvo1OzKedhl6gZ6MAX4a80g1dbAGbPuEAXq+ijR5A3OTOczOfbVnHk/KiGtCOUnVTMnRNzPxq8wzQuPjGnwKBgQCrqgTBjl9FnhTxqVWerUt8EKakffX5O/7XPdNURzdVcXXigeDecJ6mYCstqwzopwMMrU8LpfL5qi5DaO7rxBuyGIV/ALzm4xxHjYSbV2OvyfAPUmFNJH9yhVdyxQhOHhaIlraj/1r21WZ0psGFgFSKLX7FNqYE+O4ankoAhOQ8DQKBgAn0zZ+f3ceMnJphnNus+qHiKstXvzkOhdMQ+EiYvUIoO86pMIAN8aOZiwvfM6/5fX+97Vx5c6b20GR/dkauNVRv7aUPPE5yey89l4gUVt+RJ9GW2lFyWK7/e+XUGHw2j2wU5OGAIlE6/2pXZwhHMTyPZbtYiWcumga4sXWsF3HpAoGBAIp8y/92o0efo5feG1O6zGXXbQjREYozK4FrwDyCg5JryUWlr8rkIilo9gyOrQhYDC7C9j0YcO+XqmD5m54ahJlmDPSLnNnLqLnU4oELvEFJ8V/6/sJkSmkSR50wdWXIAjfJFqkxTapKOLCtAvx3rjwXPelOEBt802IoBt1qWFJVAoGBANeLoC2rf/KfDAQcH4JwRyeDhyc6GWIPyW/B4EylsSvu6/qdtzUn5ZDyRZAvme4DUYbtcTeI48faUxwk3moaJr0FmH6qRQditLyKEgF58PQ0Agd7XG/pUkvb+mZg9GbgbLDfY7XBu7Z77StQTDJNQAYE7flZhtLg9Xotl5Cb4i7u`

const privateKey2 = `MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQCeTSGWzWom93AQzYgvJ6XRPRfI4LDqUgPmIazWGTDEXTBqGN5e0lI4lnWJF+j3ZRjHOWap9bsT6wdabjzKquU1/a2xl9G8S5bGsaoOlOL8/w4jh97OWDs3QUy23cWjjXofWs4xG818wnLBLWoYXCNRxmo/jkV1+AIKcteBMPnZchpWwWWBo4WvgtlCZbp8cyBpV4QZcgZoyrszK/NFsmuqCp+odPhJhh8Iwm/DHLp6JK05JJmFwUe0oaq0wbFtMNAbQnJCpgtCMdS0Ah3PdDsgQySZyni266kq3d/9IDVirHT40Yfq5/13gCLWOUHf3DkIbPp9ZXGX9hQpi+6Uy1oTAgMBAAECggEAHSUSRBN5scboqQ9OPXBNRSK8WE2WBO4orZwRmDF3GxAVM9N0TXznimeZKC5ww+unDjbxQeVuFhK1fd7B7oZcQP59li7ffI1mKxrWtmyPBglnbv869D6mWFv7Zcea9au8ij1LrRrzUD70pcBYwjdkgU/Ii/8Dpt6McaQHLU/5ECF4yjGJcNihmlXKyb6MlpONbGelpKLg/LBnxn6ZgvgqCJGlV9gY/jqV29iUdwzNtJmYMtK6hnh3TL3cbX6Xtnj/GhPv3D9yKM14ysAk2uVwKlQhDSpj4ArMpa9bRQO/cw/jUllMxqWfLMUQDh4JYhFdOgMXjKjv+bgK/tb4meKz0QKBgQDsEnwmTBPzoA93f76LeD+d5cJFJOo3XOLhI4FxFyQ0YCK49eteU+KBOI7D0gUcQ+8SeIHju9gG5aLyR2N8hnv8CpDyvo1OzKedhl6gZ6MAX4a80g1dbAGbPuEAXq+ijR5A3OTOczOfbVnHk/KiGtCOUnVTMnRNzPxq8wzQuPjGnwKBgQCrqgTBjl9FnhTxqVWerUt8EKakffX5O/7XPdNURzdVcXXigeDecJ6mYCstqwzopwMMrU8LpfL5qi5DaO7rxBuyGIV/ALzm4xxHjYSbV2OvyfAPUmFNJH9yhVdyxQhOHhaIlraj/1r21WZ0psGFgFSKLX7FNqYE+O4ankoAhOQ8DQKBgAn0zZ+f3ceMnJphnNus+qHiKstXvzkOhdMQ+EiYvUIoO86pMIAN8aOZiwvfM6/5fX+97Vx5c6b20GR/dkauNVRv7aUPPE5yey89l4gUVt+RJ9GW2lFyWK7/e+XUGHw2j2wU5OGAIlE6/2pXZwhHMTyPZbtYiWcumga4sXWsF3HpAoGBAIp8y/92o0efo5feG1O6zGXXbQjREYozK4FrwDyCg5JryUWlr8rkIilo9gyOrQhYDC7C9j0YcO+XqmD5m54ahJlmDPSLnNnLqLnU4oELvEFJ8V/6/sJkSmkSR50wdWXIAjfJFqkxTapKOLCtAvx3rjwXPelOEBt802IoBt1qWFJVAoGBANeLoC2rf/KfDAQcH4JwRyeDhyc6GWIPyW/B4EylsSvu6/qdtzUn5ZDyRZAvme4DUYbtcTeI48faUxwk3moaJr0FmH6qRQditLyKEgF58PQ0Agd7XG/pUkvb+mZg9GbgbLDfY7XBu7Z77StQTDJNQAYE7flZhtLg9Xotl5Cb4i7u`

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

export function aesDecrypt(encryptedBase64, aesKeyBase64, ivBase64) {
  // Base64解码密钥和IV
  const key = CryptoJS.enc.Base64.parse(aesKeyBase64)
  const iv = CryptoJS.enc.Base64.parse(ivBase64)
  
  // Base64解码密文
  const encrypted = CryptoJS.enc.Base64.parse(encryptedBase64)
  
  // AES解密
  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext: encrypted },
    key,
    {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    }
  )
  
  // 转换为UTF8字符串
  return decrypted.toString(CryptoJS.enc.Utf8)
}

export function decryptResponse(encryptedBodyBase64, encryptedHeader) {
  try {
    // 1. RSA解密响应头，获取AES密钥信息
    const decryptedHeader = decrypt(encryptedHeader, true)
    if (!decryptedHeader) {
      return null
    }
    // 2. 解析JSON获取key和ivs
    const { key, ivs } = JSON.parse(decryptedHeader)
    
    // 3. AES解密响应体
    const originalBody = aesDecrypt(encryptedBodyBase64, key, ivs)
    
    return JSON.parse(originalBody) // 如果是JSON数据则解析
  } catch (error) {
    return null
  }
}

