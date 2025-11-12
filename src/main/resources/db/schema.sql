-- Todo App Database Schema
-- Database: template

DROP TABLE IF EXISTS todos;

CREATE TABLE todos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    content VARCHAR(500) NOT NULL COMMENT '할 일 내용',
    completed BOOLEAN NOT NULL DEFAULT FALSE COMMENT '완료 여부',
    created_at DATETIME(6) NOT NULL COMMENT '생성 시간',
    updated_at DATETIME(6) NOT NULL COMMENT '수정 시간',
    INDEX idx_created_at (created_at DESC),
    INDEX idx_completed (completed)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='할 일 테이블';
