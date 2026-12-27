-- phpMyAdmin SQL Dump
-- version 5.1.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 22, 2026 at 03:51 AM
-- Server version: 10.4.22-MariaDB
-- PHP Version: 7.4.26

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `dolan`
--

-- --------------------------------------------------------

--
-- Table structure for table `guru`
--

CREATE TABLE `guru` (
  `id` int(11) NOT NULL,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mapel` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sekolah` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `guru`
--

INSERT INTO `guru` (`id`, `nama`, `email`, `password_hash`, `mapel`, `sekolah`, `created_at`) VALUES
(1, 'Guru Demo', 'guru@dolan.test', '$2a$10$68kdTIqC1Zho0itzzjToRegc6mvJuVAdOG310H0HlDToIjOo.X7Ae', 'Matematika', 'SMA Nusantara', '2026-12-16 08:58:20'),
(2, 'Guru Kedua', 'guru2@dolan.test', '$2a$10$cN1inmLtyzXmnsRe0LMQ/Op09U5UK74A7KYtZPg.7btWhx982mwPS', 'Fisika', 'SMA Nusantara', '2026-12-16 08:58:20');

-- --------------------------------------------------------

--
-- Table structure for table `jawaban`
--

CREATE TABLE `jawaban` (
  `id` int(11) NOT NULL,
  `siswa_id` int(11) NOT NULL,
  `soal_id` int(11) NOT NULL,
  `opsi_id` int(11) DEFAULT NULL,
  `sesi_id` int(11) DEFAULT NULL,
  `latihan_id` int(11) DEFAULT NULL,
  `isian` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `benar` tinyint(1) NOT NULL,
  `waktu_ms` int(11) DEFAULT NULL,
  `yakin` enum('ragu','cukup','yakin') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ;

--
-- Dumping data for table `jawaban`
--

INSERT INTO `jawaban` (`id`, `siswa_id`, `soal_id`, `opsi_id`, `sesi_id`, `latihan_id`, `isian`, `benar`, `waktu_ms`, `yakin`, `created_at`) VALUES
(1, 1, 1, 1, 2, NULL, NULL, 0, 16916, 'yakin', '2026-12-13 08:10:00'),
(2, 1, 2, 5, 2, NULL, NULL, 0, 14543, 'yakin', '2026-12-13 08:10:00'),
(3, 1, 3, 10, 2, NULL, NULL, 0, 6126, 'ragu', '2026-12-13 08:10:00'),
(4, 1, 4, 13, 2, NULL, NULL, 1, 18052, 'yakin', '2026-12-13 08:10:00'),
(5, 1, 5, 15, 2, NULL, NULL, 0, 40198, 'cukup', '2026-12-13 08:10:00'),
(6, 1, 6, 19, 2, NULL, NULL, 0, 16392, 'yakin', '2026-12-13 08:10:00'),
(7, 2, 1, 1, 2, NULL, NULL, 0, 23635, 'cukup', '2026-12-13 08:10:00'),
(8, 2, 2, 6, 2, NULL, NULL, 1, 15782, 'ragu', '2026-12-13 08:10:00'),
(9, 2, 3, 10, 2, NULL, NULL, 0, 17484, 'yakin', '2026-12-13 08:10:00'),
(10, 2, 4, 13, 2, NULL, NULL, 1, 19616, 'cukup', '2026-12-13 08:10:00'),
(11, 2, 5, 17, 2, NULL, NULL, 1, 23300, 'cukup', '2026-12-13 08:10:00'),
(12, 2, 6, 19, 2, NULL, NULL, 0, 23398, 'cukup', '2026-12-13 08:10:00'),
(13, 3, 1, 2, 2, NULL, NULL, 1, 18123, 'cukup', '2026-12-13 08:10:00'),
(14, 3, 2, 6, 2, NULL, NULL, 1, 13828, 'yakin', '2026-12-13 08:10:00'),
(15, 3, 3, 10, 2, NULL, NULL, 0, 7220, 'yakin', '2026-12-13 08:10:00'),
(16, 3, 4, 13, 2, NULL, NULL, 1, 37911, 'ragu', '2026-12-13 08:10:00'),
(17, 3, 5, 15, 2, NULL, NULL, 0, 24176, 'ragu', '2026-12-13 08:10:00'),
(18, 3, 6, 19, 2, NULL, NULL, 0, 13078, 'ragu', '2026-12-13 08:10:00'),
(19, 4, 1, 1, 2, NULL, NULL, 0, 11059, 'ragu', '2026-12-13 08:10:00'),
(20, 4, 2, 6, 2, NULL, NULL, 1, 14264, 'cukup', '2026-12-13 08:10:00'),
(21, 4, 3, 10, 2, NULL, NULL, 0, 12511, 'cukup', '2026-12-13 08:10:00'),
(22, 4, 4, 13, 2, NULL, NULL, 1, 17487, 'ragu', '2026-12-13 08:10:00'),
(23, 4, 5, 15, 2, NULL, NULL, 0, 52994, 'ragu', '2026-12-13 08:10:00'),
(24, 4, 6, 19, 2, NULL, NULL, 0, 21306, 'cukup', '2026-12-13 08:10:00'),
(25, 5, 1, 2, 2, NULL, NULL, 1, 6545, 'ragu', '2026-12-13 08:10:00'),
(26, 5, 2, 6, 2, NULL, NULL, 1, 11599, 'yakin', '2026-12-13 08:10:00'),
(27, 5, 3, 9, 2, NULL, NULL, 1, 9316, 'cukup', '2026-12-13 08:10:00'),
(28, 5, 4, 13, 2, NULL, NULL, 1, 22093, 'ragu', '2026-12-13 08:10:00'),
(29, 5, 5, 15, 2, NULL, NULL, 0, 30151, 'yakin', '2026-12-13 08:10:00'),
(30, 5, 6, 20, 2, NULL, NULL, 1, 40648, 'cukup', '2026-12-13 08:10:00'),
(31, 6, 1, 1, 2, NULL, NULL, 0, 19203, 'cukup', '2026-12-13 08:10:00'),
(32, 6, 2, 6, 2, NULL, NULL, 1, 7282, 'ragu', '2026-12-13 08:10:00'),
(33, 6, 3, 9, 2, NULL, NULL, 1, 11564, 'ragu', '2026-12-13 08:10:00'),
(34, 6, 4, 11, 2, NULL, NULL, 0, 34954, 'cukup', '2026-12-13 08:10:00'),
(35, 6, 5, 17, 2, NULL, NULL, 1, 52041, 'cukup', '2026-12-13 08:10:00'),
(36, 6, 6, 19, 2, NULL, NULL, 0, 17233, 'ragu', '2026-12-13 08:10:00'),
(37, 7, 1, 1, 2, NULL, NULL, 0, 20060, 'cukup', '2026-12-13 08:10:00'),
(38, 7, 2, 6, 2, NULL, NULL, 1, 13009, 'yakin', '2026-12-13 08:10:00'),
(39, 7, 3, 9, 2, NULL, NULL, 1, 5793, 'cukup', '2026-12-13 08:10:00'),
(40, 7, 4, 13, 2, NULL, NULL, 1, 37489, 'cukup', '2026-12-13 08:10:00'),
(41, 7, 5, 15, 2, NULL, NULL, 0, 33336, 'ragu', '2026-12-13 08:10:00'),
(42, 7, 6, 20, 2, NULL, NULL, 1, 34615, 'cukup', '2026-12-13 08:10:00'),
(43, 8, 1, 1, 2, NULL, NULL, 0, 6621, 'yakin', '2026-12-13 08:10:00'),
(44, 8, 2, 6, 2, NULL, NULL, 1, 12536, 'cukup', '2026-12-13 08:10:00'),
(45, 8, 3, 9, 2, NULL, NULL, 1, 10449, 'cukup', '2026-12-13 08:10:00'),
(46, 8, 4, 13, 2, NULL, NULL, 1, 15912, 'ragu', '2026-12-13 08:10:00'),
(47, 8, 5, 17, 2, NULL, NULL, 1, 53611, 'cukup', '2026-12-13 08:10:00'),
(48, 8, 6, 20, 2, NULL, NULL, 1, 41485, 'ragu', '2026-12-13 08:10:00'),
(49, 1, 1, 1, NULL, 1, NULL, 0, 24588, 'ragu', '2026-12-15 19:30:00'),
(50, 1, 2, 6, NULL, 1, NULL, 1, 11647, 'yakin', '2026-12-15 19:30:00'),
(51, 1, 3, 9, NULL, 1, NULL, 1, 7380, 'yakin', '2026-12-15 19:30:00'),
(52, 1, 4, 11, NULL, 1, NULL, 0, 14358, 'ragu', '2026-12-15 19:30:00'),
(53, 1, 5, 17, NULL, 1, NULL, 1, 19582, 'cukup', '2026-12-15 19:30:00'),
(54, 1, 6, 20, NULL, 1, NULL, 1, 44322, 'ragu', '2026-12-15 19:30:00'),
(55, 9, 7, 25, NULL, 2, NULL, 1, 10198, 'cukup', '2026-12-14 20:00:00'),
(56, 9, 8, 27, NULL, 2, NULL, 1, 15453, 'ragu', '2026-12-14 20:00:00'),
(57, 9, 9, 29, NULL, 2, NULL, 0, 11260, 'yakin', '2026-12-14 20:00:00'),
(58, 9, 10, NULL, NULL, 2, '8', 1, 22354, 'ragu', '2026-12-14 20:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `kelas`
--

CREATE TABLE `kelas` (
  `id` int(11) NOT NULL,
  `guru_id` int(11) NOT NULL,
  `nama` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tahun_ajaran` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kode_gabung` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kelas`
--

INSERT INTO `kelas` (`id`, `guru_id`, `nama`, `tahun_ajaran`, `kode_gabung`) VALUES
(1, 1, 'XI IPA 2', '2026/2027', 'KLS-7Q2'),
(2, 1, 'X IPA 1', '2026/2027', 'KLS-4M8'),
(3, 2, 'XII IPA 1', '2026/2027', 'KLS-9Z3');

-- --------------------------------------------------------

--
-- Table structure for table `kuis`
--

CREATE TABLE `kuis` (
  `id` int(11) NOT NULL,
  `guru_id` int(11) NOT NULL,
  `judul` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mapel` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `bab` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `kelas_sasaran` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('draf','siap') COLLATE utf8mb4_unicode_ci DEFAULT 'draf',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `kuis`
--

INSERT INTO `kuis` (`id`, `guru_id`, `judul`, `mapel`, `bab`, `kelas_sasaran`, `status`, `created_at`) VALUES
(1, 1, 'Bab 3 · Barisan dan deret', 'Matematika', 'Bab 3', 'XI', 'siap', '2026-12-06 08:00:00'),
(2, 1, 'Bab 2 · Fungsi', 'Matematika', 'Bab 2', 'X', 'siap', '2026-12-02 08:00:00'),
(3, 1, 'Bab 1 · Eksponen', 'Matematika', 'Bab 1', 'X', 'draf', '2026-12-14 08:00:00'),
(4, 2, 'Bab 1 · Gerak lurus', 'Fisika', 'Bab 1', 'XII', 'draf', '2026-12-11 08:00:00');

-- --------------------------------------------------------

--
-- Table structure for table `latihan`
--

CREATE TABLE `latihan` (
  `id` int(11) NOT NULL,
  `siswa_id` int(11) NOT NULL,
  `kuis_id` int(11) NOT NULL,
  `skor` int(11) DEFAULT NULL,
  `mulai_at` datetime DEFAULT current_timestamp(),
  `selesai_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `latihan`
--

INSERT INTO `latihan` (`id`, `siswa_id`, `kuis_id`, `skor`, `mulai_at`, `selesai_at`) VALUES
(1, 1, 1, 60, '2026-12-15 19:30:00', '2026-12-15 19:30:00'),
(2, 9, 2, 42, '2026-12-14 20:00:00', '2026-12-14 20:00:00'),
(3, 1, 1, NULL, '2026-12-16 09:31:54', NULL),
(4, 1, 1, NULL, '2026-12-16 09:34:10', NULL),
(5, 1, 1, NULL, '2026-12-16 09:34:20', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `opsi`
--

CREATE TABLE `opsi` (
  `id` int(11) NOT NULL,
  `soal_id` int(11) NOT NULL,
  `huruf` char(1) COLLATE utf8mb4_unicode_ci NOT NULL,
  `teks` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_kunci` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `opsi`
--

INSERT INTO `opsi` (`id`, `soal_id`, `huruf`, `teks`, `is_kunci`) VALUES
(1, 1, 'A', '23', 0),
(2, 1, 'B', '27', 1),
(3, 1, 'C', '31', 0),
(4, 1, 'D', '28', 0),
(5, 2, 'A', '3', 0),
(6, 2, 'B', '4', 1),
(7, 2, 'C', '5', 0),
(8, 2, 'D', '9', 0),
(9, 3, 'A', 'Benar', 1),
(10, 3, 'B', 'Salah', 0),
(11, 4, 'A', '145', 0),
(12, 4, 'B', '150', 0),
(13, 4, 'C', '155', 1),
(14, 4, 'D', '165', 0),
(15, 5, 'A', '16', 0),
(16, 5, 'B', '17', 0),
(17, 5, 'C', '18', 1),
(18, 5, 'D', '20', 0),
(19, 6, 'A', 'Benar, karena selalu bertambah', 0),
(20, 6, 'B', 'Salah, karena selisih antarsuku tidak tetap', 1),
(21, 6, 'C', 'Benar, karena bedanya 3', 0),
(22, 6, 'D', 'Salah, karena ini barisan geometri', 0),
(23, 7, 'A', '8', 0),
(24, 7, 'B', '10', 0),
(25, 7, 'C', '11', 1),
(26, 7, 'D', '14', 0),
(27, 8, 'A', 'Benar', 1),
(28, 8, 'B', 'Salah', 0),
(29, 9, 'A', 'x > 2', 0),
(30, 9, 'B', 'x ≠ 2', 1),
(31, 9, 'C', 'x ≠ 0', 0),
(32, 9, 'D', 'Semua bilangan real', 0),
(33, 10, 'A', '8', 1),
(34, 11, 'A', '2⁷', 1),
(35, 11, 'B', '2¹²', 0),
(36, 11, 'C', '4⁷', 0),
(37, 11, 'D', '4¹²', 0),
(38, 12, 'A', '9x⁶', 0),
(39, 12, 'B', '27x⁵', 0),
(40, 12, 'C', '27x⁶', 1),
(41, 12, 'D', '9x⁵', 0);

-- --------------------------------------------------------

--
-- Table structure for table `peserta_sesi`
--

CREATE TABLE `peserta_sesi` (
  `id` int(11) NOT NULL,
  `sesi_id` int(11) NOT NULL,
  `siswa_id` int(11) NOT NULL,
  `tim` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `poin` int(11) DEFAULT 0,
  `tereliminasi` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `peserta_sesi`
--

INSERT INTO `peserta_sesi` (`id`, `sesi_id`, `siswa_id`, `tim`, `poin`, `tereliminasi`) VALUES
(1, 2, 1, 'A', 16, 0),
(2, 2, 2, 'B', 44, 0),
(3, 2, 3, 'C', 39, 0),
(4, 2, 4, 'D', 29, 0),
(5, 2, 5, 'A', 75, 0),
(6, 2, 6, 'B', 41, 0),
(7, 2, 7, 'C', 56, 0),
(8, 2, 8, 'D', 69, 0);

-- --------------------------------------------------------

--
-- Table structure for table `petak_sawah`
--

CREATE TABLE `petak_sawah` (
  `id` int(11) NOT NULL,
  `sesi_id` int(11) NOT NULL,
  `baris` tinyint(4) NOT NULL,
  `kolom` tinyint(4) NOT NULL,
  `nilai` int(11) NOT NULL,
  `tim_pemilik` char(1) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `petak_sawah`
--

INSERT INTO `petak_sawah` (`id`, `sesi_id`, `baris`, `kolom`, `nilai`, `tim_pemilik`) VALUES
(1, 3, 1, 1, 10, NULL),
(2, 3, 1, 2, 20, NULL),
(3, 3, 1, 3, 10, NULL),
(4, 3, 1, 4, 30, NULL),
(5, 3, 1, 5, 10, NULL),
(6, 3, 2, 1, 20, NULL),
(7, 3, 2, 2, 50, NULL),
(8, 3, 2, 3, 20, NULL),
(9, 3, 2, 4, 10, NULL),
(10, 3, 2, 5, 20, NULL),
(11, 3, 3, 1, 10, NULL),
(12, 3, 3, 2, 20, NULL),
(13, 3, 3, 3, 50, NULL),
(14, 3, 3, 4, 20, NULL),
(15, 3, 3, 5, 10, NULL),
(16, 3, 4, 1, 20, NULL),
(17, 3, 4, 2, 10, NULL),
(18, 3, 4, 3, 20, NULL),
(19, 3, 4, 4, 50, NULL),
(20, 3, 4, 5, 20, NULL),
(21, 3, 5, 1, 10, NULL),
(22, 3, 5, 2, 30, NULL),
(23, 3, 5, 3, 10, NULL),
(24, 3, 5, 4, 20, NULL),
(25, 3, 5, 5, 10, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `sesi`
--

CREATE TABLE `sesi` (
  `id` int(11) NOT NULL,
  `guru_id` int(11) NOT NULL,
  `kuis_id` int(11) NOT NULL,
  `kelas_id` int(11) NOT NULL,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `template` enum('speed_clash','rebut_sawah') COLLATE utf8mb4_unicode_ci NOT NULL,
  `mode` enum('latihan','arena') COLLATE utf8mb4_unicode_ci DEFAULT 'latihan',
  `jumlah_soal` int(11) DEFAULT 10,
  `kode_room` char(6) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('draf','terjadwal','berlangsung','selesai') COLLATE utf8mb4_unicode_ci DEFAULT 'draf',
  `jadwal` datetime DEFAULT NULL,
  `mulai_at` datetime DEFAULT NULL,
  `selesai_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sesi`
--

INSERT INTO `sesi` (`id`, `guru_id`, `kuis_id`, `kelas_id`, `nama`, `template`, `mode`, `jumlah_soal`, `kode_room`, `status`, `jadwal`, `mulai_at`, `selesai_at`) VALUES
(1, 1, 1, 1, 'Pemanasan Bab 3', 'speed_clash', 'latihan', 6, '482913', 'terjadwal', '2026-12-17 07:30:00', NULL, NULL),
(2, 1, 1, 1, 'Kuis harian Barisan', 'speed_clash', 'arena', 6, '731406', 'selesai', '2026-12-13 08:00:00', '2026-12-13 08:00:00', '2026-12-13 08:25:00'),
(3, 1, 2, 2, 'Rebut Sawah Fungsi', 'rebut_sawah', 'arena', 4, '905217', 'draf', NULL, NULL, NULL),
(4, 1, 3, 1, 'Speed Clash', 'speed_clash', 'arena', 10, '642224', 'terjadwal', NULL, NULL, NULL),
(5, 1, 3, 2, 'Speed Clash', 'speed_clash', 'arena', 10, '777964', 'terjadwal', NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `siswa`
--

CREATE TABLE `siswa` (
  `id` int(11) NOT NULL,
  `kelas_id` int(11) NOT NULL,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `nis` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tim_default` char(1) COLLATE utf8mb4_unicode_ci DEFAULT 'A',
  `login_terakhir` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `siswa`
--

INSERT INTO `siswa` (`id`, `kelas_id`, `nama`, `nis`, `tim_default`, `login_terakhir`) VALUES
(1, 1, 'Rara Anggraini', '20261040', 'A', '2026-12-16 09:34:09'),
(2, 1, 'Bima Saputra', '20261041', 'B', NULL),
(3, 1, 'Citra Lestari', '20261042', 'C', NULL),
(4, 1, 'Dimas Pratama', '20261043', 'D', NULL),
(5, 1, 'Eka Wulandari', '20261044', 'A', NULL),
(6, 1, 'Fajar Nugroho', '20261045', 'B', NULL),
(7, 1, 'Gita Permata', '20261046', 'C', NULL),
(8, 1, 'Hendra Wijaya', '20261047', 'D', NULL),
(9, 2, 'Indah Puspita', '20261048', 'A', NULL),
(10, 2, 'Joko Susilo', '20261049', 'B', NULL),
(11, 2, 'Kartika Sari', '20261050', 'C', NULL),
(12, 2, 'Lukman Hakim', '20261051', 'D', NULL),
(13, 2, 'Maya Safitri', '20261052', 'A', NULL),
(14, 2, 'Nanda Kurniawan', '20261053', 'B', NULL),
(15, 2, 'Okta Ramadhani', '20261054', 'C', NULL),
(16, 2, 'Putri Ayu', '20261055', 'D', NULL),
(17, 3, 'Siswa Guru Kedua', '20261060', 'A', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `smartboard`
--

CREATE TABLE `smartboard` (
  `id` int(11) NOT NULL,
  `guru_id` int(11) NOT NULL,
  `nama` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `kode_pairing` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `terakhir_aktif` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `smartboard`
--

INSERT INTO `smartboard` (`id`, `guru_id`, `nama`, `kode_pairing`, `terakhir_aktif`) VALUES
(1, 1, 'Smartboard Ruang XI IPA 2', 'SB-4821', '2026-12-15 09:15:00');

-- --------------------------------------------------------

--
-- Table structure for table `soal`
--

CREATE TABLE `soal` (
  `id` int(11) NOT NULL,
  `kuis_id` int(11) NOT NULL,
  `tipe` enum('pilihan_ganda','benar_salah','isian') COLLATE utf8mb4_unicode_ci NOT NULL,
  `teks` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `bloom` enum('C1','C2','C3','C4','C5','C6') COLLATE utf8mb4_unicode_ci NOT NULL,
  `kesulitan` enum('mudah','sedang','sulit') COLLATE utf8mb4_unicode_ci DEFAULT 'sedang',
  `durasi_detik` int(11) DEFAULT 30,
  `pembahasan` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `soal`
--

INSERT INTO `soal` (`id`, `kuis_id`, `tipe`, `teks`, `bloom`, `kesulitan`, `durasi_detik`, `pembahasan`, `created_at`) VALUES
(1, 1, 'pilihan_ganda', 'Suku ke-7 dari barisan 3, 7, 11, … adalah?', 'C3', 'sedang', 30, 'U7 = 3 + 6 × 4 = 27', '2026-12-06 08:10:00'),
(2, 1, 'pilihan_ganda', 'Beda dari barisan aritmetika 5, 9, 13, 17, … adalah?', 'C1', 'mudah', 20, 'b = 9 − 5 = 4', '2026-12-06 08:11:00'),
(3, 1, 'benar_salah', 'Barisan 2, 6, 18, 54, … adalah barisan geometri dengan rasio 3.', 'C2', 'mudah', 20, '6/2 = 18/6 = 54/18 = 3, jadi rasionya 3.', '2026-12-06 08:12:00'),
(4, 1, 'pilihan_ganda', 'Jumlah 10 suku pertama deret 2 + 5 + 8 + … adalah?', 'C3', 'sedang', 45, 'S10 = 10/2 × (2·2 + 9·3) = 5 × 31 = 155', '2026-12-06 08:13:00'),
(5, 1, 'pilihan_ganda', 'Tabungan Sari bertambah Rp5.000 setiap minggu mulai dari Rp20.000. Pada minggu ke berapa tabungannya pertama kali melebihi Rp100.000?', 'C4', 'sulit', 60, 'Un = 20.000 + (n−1) × 5.000 > 100.000 → n − 1 > 16 → n = 18', '2026-12-06 08:14:00'),
(6, 1, 'pilihan_ganda', 'Seorang siswa menyimpulkan bahwa 1, 4, 9, 16, … adalah barisan aritmetika. Penilaian yang tepat adalah…', 'C5', 'sulit', 60, 'Selisihnya 3, 5, 7 (tidak tetap), jadi bukan barisan aritmetika; ini barisan bilangan kuadrat.', '2026-12-06 08:15:00'),
(7, 2, 'pilihan_ganda', 'Jika f(x) = 2x + 3, maka f(4) = …', 'C3', 'mudah', 30, 'f(4) = 2·4 + 3 = 11', '2026-12-02 08:10:00'),
(8, 2, 'benar_salah', 'Setiap fungsi adalah relasi, tetapi tidak setiap relasi adalah fungsi.', 'C2', 'mudah', 20, 'Fungsi adalah relasi khusus: setiap anggota domain punya tepat satu pasangan.', '2026-12-02 08:11:00'),
(9, 2, 'pilihan_ganda', 'Domain alami dari f(x) = 1/(x − 2) adalah…', 'C4', 'sedang', 45, 'Penyebut tidak boleh nol, jadi x ≠ 2.', '2026-12-02 08:12:00'),
(10, 2, 'isian', 'Jika f(x) = x² − 1, berapakah f(3)?', 'C3', 'mudah', 30, 'f(3) = 9 − 1 = 8', '2026-12-02 08:13:00'),
(11, 3, 'pilihan_ganda', 'Hasil dari 2³ × 2⁴ adalah…', 'C1', 'mudah', 20, 'a^m × a^n = a^(m+n) = 2⁷ = 128', '2026-12-14 08:10:00'),
(12, 3, 'pilihan_ganda', 'Bentuk sederhana dari (3x²)³ adalah…', 'C3', 'sedang', 30, '(3x²)³ = 27x⁶', '2026-12-14 08:11:00');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `guru`
--
ALTER TABLE `guru`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `jawaban`
--
ALTER TABLE `jawaban`
  ADD PRIMARY KEY (`id`),
  ADD KEY `siswa_id` (`siswa_id`),
  ADD KEY `soal_id` (`soal_id`),
  ADD KEY `opsi_id` (`opsi_id`),
  ADD KEY `sesi_id` (`sesi_id`),
  ADD KEY `latihan_id` (`latihan_id`);

--
-- Indexes for table `kelas`
--
ALTER TABLE `kelas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode_gabung` (`kode_gabung`),
  ADD KEY `guru_id` (`guru_id`);

--
-- Indexes for table `kuis`
--
ALTER TABLE `kuis`
  ADD PRIMARY KEY (`id`),
  ADD KEY `guru_id` (`guru_id`);

--
-- Indexes for table `latihan`
--
ALTER TABLE `latihan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `siswa_id` (`siswa_id`),
  ADD KEY `kuis_id` (`kuis_id`);

--
-- Indexes for table `opsi`
--
ALTER TABLE `opsi`
  ADD PRIMARY KEY (`id`),
  ADD KEY `soal_id` (`soal_id`);

--
-- Indexes for table `peserta_sesi`
--
ALTER TABLE `peserta_sesi`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_peserta` (`sesi_id`,`siswa_id`),
  ADD KEY `siswa_id` (`siswa_id`);

--
-- Indexes for table `petak_sawah`
--
ALTER TABLE `petak_sawah`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_petak` (`sesi_id`,`baris`,`kolom`);

--
-- Indexes for table `sesi`
--
ALTER TABLE `sesi`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode_room` (`kode_room`),
  ADD KEY `guru_id` (`guru_id`),
  ADD KEY `kuis_id` (`kuis_id`),
  ADD KEY `kelas_id` (`kelas_id`);

--
-- Indexes for table `siswa`
--
ALTER TABLE `siswa`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_siswa_kelas_nis` (`kelas_id`,`nis`);

--
-- Indexes for table `smartboard`
--
ALTER TABLE `smartboard`
  ADD PRIMARY KEY (`id`),
  ADD KEY `guru_id` (`guru_id`);

--
-- Indexes for table `soal`
--
ALTER TABLE `soal`
  ADD PRIMARY KEY (`id`),
  ADD KEY `kuis_id` (`kuis_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `guru`
--
ALTER TABLE `guru`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `jawaban`
--
ALTER TABLE `jawaban`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `kelas`
--
ALTER TABLE `kelas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `kuis`
--
ALTER TABLE `kuis`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `latihan`
--
ALTER TABLE `latihan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `opsi`
--
ALTER TABLE `opsi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=42;

--
-- AUTO_INCREMENT for table `peserta_sesi`
--
ALTER TABLE `peserta_sesi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `petak_sawah`
--
ALTER TABLE `petak_sawah`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT for table `sesi`
--
ALTER TABLE `sesi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `siswa`
--
ALTER TABLE `siswa`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `smartboard`
--
ALTER TABLE `smartboard`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `soal`
--
ALTER TABLE `soal`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `jawaban`
--
ALTER TABLE `jawaban`
  ADD CONSTRAINT `jawaban_ibfk_1` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `jawaban_ibfk_2` FOREIGN KEY (`soal_id`) REFERENCES `soal` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `jawaban_ibfk_3` FOREIGN KEY (`opsi_id`) REFERENCES `opsi` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `jawaban_ibfk_4` FOREIGN KEY (`sesi_id`) REFERENCES `sesi` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `jawaban_ibfk_5` FOREIGN KEY (`latihan_id`) REFERENCES `latihan` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `kelas`
--
ALTER TABLE `kelas`
  ADD CONSTRAINT `kelas_ibfk_1` FOREIGN KEY (`guru_id`) REFERENCES `guru` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `kuis`
--
ALTER TABLE `kuis`
  ADD CONSTRAINT `kuis_ibfk_1` FOREIGN KEY (`guru_id`) REFERENCES `guru` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `latihan`
--
ALTER TABLE `latihan`
  ADD CONSTRAINT `latihan_ibfk_1` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `latihan_ibfk_2` FOREIGN KEY (`kuis_id`) REFERENCES `kuis` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `opsi`
--
ALTER TABLE `opsi`
  ADD CONSTRAINT `opsi_ibfk_1` FOREIGN KEY (`soal_id`) REFERENCES `soal` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `peserta_sesi`
--
ALTER TABLE `peserta_sesi`
  ADD CONSTRAINT `peserta_sesi_ibfk_1` FOREIGN KEY (`sesi_id`) REFERENCES `sesi` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `peserta_sesi_ibfk_2` FOREIGN KEY (`siswa_id`) REFERENCES `siswa` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `petak_sawah`
--
ALTER TABLE `petak_sawah`
  ADD CONSTRAINT `petak_sawah_ibfk_1` FOREIGN KEY (`sesi_id`) REFERENCES `sesi` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `sesi`
--
ALTER TABLE `sesi`
  ADD CONSTRAINT `sesi_ibfk_1` FOREIGN KEY (`guru_id`) REFERENCES `guru` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `sesi_ibfk_2` FOREIGN KEY (`kuis_id`) REFERENCES `kuis` (`id`),
  ADD CONSTRAINT `sesi_ibfk_3` FOREIGN KEY (`kelas_id`) REFERENCES `kelas` (`id`);

--
-- Constraints for table `siswa`
--
ALTER TABLE `siswa`
  ADD CONSTRAINT `siswa_ibfk_1` FOREIGN KEY (`kelas_id`) REFERENCES `kelas` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `smartboard`
--
ALTER TABLE `smartboard`
  ADD CONSTRAINT `smartboard_ibfk_1` FOREIGN KEY (`guru_id`) REFERENCES `guru` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `soal`
--
ALTER TABLE `soal`
  ADD CONSTRAINT `soal_ibfk_1` FOREIGN KEY (`kuis_id`) REFERENCES `kuis` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
