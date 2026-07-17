import { randomInt, randomBytes } from 'node:crypto'

// Синтетические генераторы реквизитов (только для демо, non-production).

function digits(n) {
  let s = ''
  for (let i = 0; i < n; i++) s += randomInt(0, 10)
  return s
}

// ИНН / СТИР — 9 цифр
export function genTIN() {
  return digits(9)
}

// Банковский счёт — 20 цифр
export function genBankAccount() {
  return digits(20)
}

// Статистический код — зависит от региона и сектора (демо-схема)
const REGION_CODES = {
  Toshkent: '26', 'Toshkent viloyati': '27', Samarqand: '30', Buxoro: '35',
  Andijon: '03', "Farg‘ona": '33', Namangan: '14', Xorazm: '33',
  Qashqadaryo: '10', Surxondaryo: '18', Jizzax: '08', Sirdaryo: '24',
  Navoiy: '12', "Qoraqalpog‘iston": '35'
}
const SECTOR_CODES = {
  retail: '47', it: '62', agro: '01', manufacturing: '10',
  services: '96', food: '56', construction: '41', export: '46'
}
export function genStatCode(region, sector) {
  const r = REGION_CODES[region] || String(randomInt(1, 40)).padStart(2, '0')
  const s = SECTOR_CODES[sector] || String(randomInt(10, 99))
  return `${r}-${s}-${digits(5)}`
}

// Номер сертификата — CERT-YYYY-NNNNN
export function genCertNumber(year) {
  return `CERT-${year}-${digits(5)}`
}

// Серийный номер ЭЦП — hex
export function genEdsSerial() {
  return randomBytes(8).toString('hex').toUpperCase()
}

// Название юрлица по идее/сектору (демо)
const SECTOR_PREFIX = {
  retail: 'Savdo', it: 'Digital', agro: 'Agro', manufacturing: 'Ishlab chiqarish',
  services: 'Servis', food: 'Food', construction: 'Qurilish', export: 'Export'
}
export function genEnterpriseName(sector) {
  const prefix = SECTOR_PREFIX[sector] || 'Biznes'
  return `"${prefix} ${randomBytes(2).toString('hex').toUpperCase()}" MChJ`
}
