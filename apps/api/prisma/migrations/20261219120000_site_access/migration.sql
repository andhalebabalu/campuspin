-- Site access: LIVE / LAUNCHING / MAINTENANCE mode, and the IP addresses that see the real
-- platform while the site is closed.

-- CreateTable
CREATE TABLE `site_access_ips` (
    `id` CHAR(36) NOT NULL,
    `address` VARCHAR(50) NOT NULL,
    `label` VARCHAR(80) NULL,
    `createdById` CHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `site_access_ips_address_key`(`address`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `site_access_ips` ADD CONSTRAINT `site_access_ips_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- The public launch: until 1 January 2027, 00:00 India time (2026-12-31 18:30 UTC), visitors see
-- the "Launching soon" page; at that moment the site opens by itself. Super admins change this in
-- Admin → Site access. INSERT IGNORE keeps a setting someone already saved.
INSERT IGNORE INTO `platform_settings` (`key`, `value`, `updatedById`, `updatedAt`)
VALUES (
    'site.access',
    '{"mode":"LAUNCHING","launchAt":"2026-12-31T18:30:00.000Z","maintenanceUntil":null,"message":null}',
    NULL,
    CURRENT_TIMESTAMP(3)
);
