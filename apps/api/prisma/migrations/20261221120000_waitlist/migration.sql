-- The launch waitlist: one row per email or mobile number.

-- CreateTable
CREATE TABLE `waitlist_signups` (
    `id` CHAR(36) NOT NULL,
    `email` VARCHAR(254) NULL,
    `phone` VARCHAR(16) NULL,
    `role` VARCHAR(16) NOT NULL DEFAULT 'STUDENT',
    `city` VARCHAR(80) NULL,
    `source` VARCHAR(24) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `waitlist_signups_email_key`(`email`),
    UNIQUE INDEX `waitlist_signups_phone_key`(`phone`),
    INDEX `waitlist_signups_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
