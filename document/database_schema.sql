-- ============================================
-- 你好吗 - 数据库模式
-- 基于 数据库设计文档.md 生成
-- 目标：MySQL 5.7+ / 8.0+
-- ============================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- --------------------------------------------
-- 1. 用户表
-- --------------------------------------------
DROP TABLE IF EXISTS `checkin`;
DROP TABLE IF EXISTS `notification`;
DROP TABLE IF EXISTS `user`;

CREATE TABLE `user` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键 ID',
  `nickname` VARCHAR(50) DEFAULT NULL COMMENT '昵称',
  `email` VARCHAR(255) NOT NULL COMMENT '用户的通知邮箱',
  `timezone` VARCHAR(50) NOT NULL DEFAULT 'Asia/Shanghai' COMMENT '用户所在时区，用于计算「天」',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户基础信息与通知邮箱';

-- --------------------------------------------
-- 2. 签到记录表
-- --------------------------------------------
CREATE TABLE `checkin` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '签到记录主键 ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '对应用户 ID',
  `checkin_date` DATE NOT NULL COMMENT '签到日期（按用户时区计算后的自然日）',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_checkin_user_date` (`user_id`, `checkin_date`),
  CONSTRAINT `fk_checkin_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户每日签到记录';

-- --------------------------------------------
-- 3. 邮件通知记录表
-- --------------------------------------------
CREATE TABLE `notification` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '通知记录主键 ID',
  `user_id` BIGINT UNSIGNED NOT NULL COMMENT '接收通知的用户 ID',
  `type` VARCHAR(50) NOT NULL COMMENT '通知类型，如 missed_checkin_2days',
  `status` SMALLINT NOT NULL DEFAULT 0 COMMENT '发送状态：0=待发送,1=已发送,2=失败',
  `subject` VARCHAR(255) DEFAULT NULL COMMENT '邮件标题',
  `content` TEXT DEFAULT NULL COMMENT '邮件正文或模板渲染结果',
  `error_message` VARCHAR(500) DEFAULT NULL COMMENT '发送失败时的错误信息',
  `scheduled_at` DATETIME DEFAULT NULL COMMENT '计划发送时间',
  `sent_at` DATETIME DEFAULT NULL COMMENT '实际发送时间',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '记录创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_notification_user_type` (`user_id`, `type`),
  KEY `idx_notification_status` (`status`),
  CONSTRAINT `fk_notification_user` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='邮件通知发送记录';

SET FOREIGN_KEY_CHECKS = 1;
