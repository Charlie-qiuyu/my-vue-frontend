/**
 * 判断是否为外部链接
 */
 export function isExternal(path) {
    return /^(https?:|mailto:|tel:)/.test(path)
  }
  
  /**
   * 验证手机号码
   */
  export function isValidPhone(phone) {
    return /^1[3-9]\d{9}$/.test(phone)
  }
  
  /**
   * 验证邮箱
   */
  export function isValidEmail(email) {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
  }
  
  /**
   * 验证密码强度（至少6位，包含字母和数字）
   */
  export function isStrongPassword(password) {
    return /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/.test(password)
  }
  
  /**
   * 验证身份证号码
   */
  export function isValidIdCard(idCard) {
    return /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(idCard)
  }