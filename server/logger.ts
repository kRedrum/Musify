import winston from 'winston'

const consoleFormat = winston.format.printf(
  ({ level, message, timestamp, stack, ...meta }) => {
    const metaKeys = Object.keys(meta)
    const metaString = metaKeys.length ? ` ${JSON.stringify(meta)}` : ''
    return `${timestamp} [${level}]: ${stack || message}${metaString}`
  }
)

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.errors({ stack: true }),
    winston.format.timestamp(),
    winston.format.colorize(),
    consoleFormat
  ),
  transports: [
    new winston.transports.Console({
      handleExceptions: true,
      handleRejections: true
    })
  ],
  exitOnError: false
})
