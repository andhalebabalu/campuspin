-- "Request early access" from the closed page: approved requests add the IP to site_access_ips.

-- CreateTable
CREATE TABLE `site_access_requests` (
    `id` CHAR(36) NOT NULL,
    `ip` VARCHAR(50) NOT NULL,
    `name` VARCHAR(80) NOT NULL,
    `contact` VARCHAR(254) NOT NULL,
    `reason` VARCHAR(300) NULL,
    `userAgent` VARCHAR(200) NULL,
    `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    `note` VARCHAR(300) NULL,
    `decidedById` CHAR(36) NULL,
    `decidedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `site_access_requests_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `site_access_requests_ip_idx`(`ip`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `site_access_requests` ADD CONSTRAINT `site_access_requests_decidedById_fkey` FOREIGN KEY (`decidedById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
