import dayjs from 'dayjs'
import timezone from 'dayjs/plugin/timezone'
import utc from 'dayjs/plugin/utc'

dayjs.extend(utc)
dayjs.extend(timezone)

const TIME_ZONE = 'Asia/Shanghai'

export function formatDateTime(timestamp: number): string {
  const date = dayjs(timestamp).tz(TIME_ZONE)
  return date.isValid() ? date.format('YYYY 年 MM 月 DD 日 HH:mm:ss') : ''
}

export function formatYearMonth(timestamp: number): string {
  const date = dayjs(timestamp).tz(TIME_ZONE)
  return date.isValid() ? date.format('YYYY 年 M 月') : ''
}
