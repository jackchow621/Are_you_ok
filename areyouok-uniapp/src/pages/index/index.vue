<template>
  <view class="page">
    <view class="header">
      <text class="app-title">are you OK?</text>
      <text class="app-subtitle">每天点一下，让关心你的人知道你很好</text>
    </view>

    <view class="form">
      <view class="input-group">
        <text class="label">你的姓名</text>
        <input
          class="input"
          type="text"
          v-model="nickname"
          placeholder="请输入姓名"
          placeholder-class="placeholder"
        />
      </view>
      <view class="input-group">
        <text class="label">联系人邮箱</text>
        <input
          class="input"
          type="text"
          v-model="email"
          placeholder="用于接收提醒邮件"
          placeholder-class="placeholder"
        />
      </view>
    </view>

    <view class="btn-wrap">
      <button
        class="ok-btn"
        :class="{ 'ok-btn--loading': loading }"
        :disabled="loading || !canSubmit"
        @tap="handleCheckin"
      >
        <text v-if="!loading" class="ok-btn-text">I'm OK</text>
        <text v-else class="ok-btn-text">签到中...</text>
      </button>
    </view>

    <view v-if="toast" class="toast" :class="toastType">
      <text class="toast-text">{{ toast }}</text>
    </view>
  </view>
</template>

<script>
import { checkin } from '@/api/checkin.js'

export default {
  data() {
    return {
      nickname: '',
      email: '',
      loading: false,
      toast: '',
      toastType: 'success', // success | error
    }
  },
  computed: {
    canSubmit() {
      return this.nickname.trim() && this.email.trim()
    },
  },
  onLoad() {
    this.loadStoredUser()
  },
  methods: {
    loadStoredUser() {
      try {
        const stored = uni.getStorageSync('areyouok_user')
        if (stored) {
          const { nickname, email } = JSON.parse(stored)
          if (nickname) this.nickname = nickname
          if (email) this.email = email
        }
      } catch (e) {
        console.warn('load stored user failed', e)
      }
    },
    saveUser() {
      try {
        uni.setStorageSync('areyouok_user', JSON.stringify({
          nickname: this.nickname.trim(),
          email: this.email.trim(),
        }))
      } catch (e) {
        console.warn('save user failed', e)
      }
    },
    showToast(msg, type = 'success') {
      this.toast = msg
      this.toastType = type
      setTimeout(() => {
        this.toast = ''
      }, 2500)
    },
    async handleCheckin() {
      if (!this.canSubmit || this.loading) return

      const nickname = this.nickname.trim()
      const email = this.email.trim()

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        this.showToast('请输入有效的邮箱地址', 'error')
        return
      }

      this.loading = true
      this.saveUser()

      try {
        const res = await checkin({ nickname, email })
        if (res.code === 0) {
          this.showToast('签到成功！今天也要好好的')
        } else if (res.code === 2001) {
          // 当天已签到
          this.showToast('你今天已经签到过啦', 'success')
        } else {
          this.showToast(res.message || '签到失败，请稍后重试', 'error')
        }
      } catch (err) {
        console.error('checkin error', err)
        this.showToast('网络异常，请检查网络后重试', 'error')
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FDF6ED 0%, #F5E6D3 100%);
  padding: 80rpx 48rpx 60rpx;
  box-sizing: border-box;
}

.header {
  text-align: center;
  margin-bottom: 80rpx;
}

.app-title {
  display: block;
  font-size: 52rpx;
  font-weight: 600;
  color: #2C1810;
  letter-spacing: 2rpx;
  margin-bottom: 16rpx;
}

.app-subtitle {
  display: block;
  font-size: 28rpx;
  color: #8B7355;
  line-height: 1.5;
}

.form {
  margin-bottom: 60rpx;
}

.input-group {
  margin-bottom: 40rpx;
}

.label {
  display: block;
  font-size: 28rpx;
  color: #5C4A3A;
  margin-bottom: 16rpx;
}

.input {
  width: 100%;
  height: 88rpx;
  padding: 0 28rpx;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 20rpx;
  font-size: 30rpx;
  color: #2C1810;
  box-sizing: border-box;
  border: 2rpx solid rgba(139, 115, 85, 0.2);
}

.input:focus {
  border-color: #C4A574;
  background: #fff;
}

.placeholder {
  color: #B8A890;
}

.btn-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40rpx 0;
}

.ok-btn {
  width: 320rpx;
  height: 320rpx;
  border-radius: 50%;
  background: linear-gradient(145deg, #E8B86D 0%, #D4A055 100%);
  box-shadow:
    0 12rpx 32rpx rgba(212, 160, 85, 0.35),
    inset 0 2rpx 0 rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.ok-btn::after {
  border: none;
}

.ok-btn:active:not([disabled]) {
  transform: scale(0.96);
  box-shadow: 0 8rpx 24rpx rgba(212, 160, 85, 0.3);
}

.ok-btn[disabled] {
  opacity: 0.7;
}

.ok-btn--loading {
  opacity: 0.9;
}

.ok-btn-text {
  font-size: 44rpx;
  font-weight: 600;
  color: #2C1810;
  letter-spacing: 4rpx;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 120rpx;
  transform: translateX(-50%);
  padding: 20rpx 40rpx;
  border-radius: 16rpx;
  max-width: 80%;
  z-index: 100;
}

.toast.success {
  background: rgba(76, 140, 100, 0.95);
  color: #fff;
}

.toast.error {
  background: rgba(180, 80, 80, 0.95);
  color: #fff;
}

.toast-text {
  font-size: 28rpx;
}
</style>
