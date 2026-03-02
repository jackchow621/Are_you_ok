/**
 * 签到相关 API
 */
import config from '@/utils/config.js'

/**
 * 每日签到
 * @param {Object} params - { nickname: string, email: string }
 * @returns {Promise<{ code: number, message: string, data?: any }>}
 */
export function checkin(params) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: `${config.baseUrl}/api/checkin`,
      method: 'POST',
      data: params,
      timeout: config.timeout,
      header: {
        'Content-Type': 'application/json',
      },
      success: (res) => {
        resolve(res.data)
      },
      fail: (err) => {
        reject(err)
      },
    })
  })
}
