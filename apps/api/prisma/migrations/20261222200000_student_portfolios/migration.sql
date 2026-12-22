-- A student's one-page portfolio, public at /p/<slug> once published.

-- CreateTable
CREATE TABLE `student_portfolios` (
    `id` CHAR(36) NOT NULL,
    `userId` CHAR(36) NOT NULL,
    `slug` VARCHAR(40) NOT NULL,
    `published` BOOLEAN NOT NULL DEFAULT false,
    `headline` VARCHAR(120) NULL,
    `about` TEXT NULL,
    `location` VARCHAR(80) NULL,
    `contactEmail` VARCHAR(254) NULL,
    `contactPhone` VARCHAR(20) NULL,
    `sections` JSON NOT NULL,
    `publishedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `student_portfolios_userId_key`(`userId`),
    UNIQUE INDEX `student_portfolios_slug_key`(`slug`),
    INDEX `student_portfolios_published_idx`(`published`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `student_portfolios` ADD CONSTRAINT `student_portfolios_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
